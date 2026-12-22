require 'socket'
require 'json'
require 'securerandom'
require 'uri'

root = File.expand_path(__dir__)
port = (ARGV[0] || '8766').to_i
host = ENV['HOST'] || '127.0.0.1'

MIME = {
  '.html' => 'text/html; charset=utf-8',
  '.css'  => 'text/css; charset=utf-8',
  '.js'   => 'application/javascript; charset=utf-8',
  '.json' => 'application/json; charset=utf-8',
  '.svg'  => 'image/svg+xml',
  '.png'  => 'image/png',
}.freeze

CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'.chars.freeze
ROUND_ADVANCE_DELAY = 1.4
ROOMS = {}
ROOMS_MUTEX = Mutex.new

def generate_room_code
  loop do
    code = Array.new(6) { CODE_CHARS.sample }.join
    return code unless ROOMS.key?(code)
  end
end

def send_response(sock, status_code, status_text, content_type, body, head_only: false)
  headers = [
    "HTTP/1.1 #{status_code} #{status_text}",
    "Content-Type: #{content_type}",
    "Content-Length: #{body.bytesize}",
    'Cache-Control: no-store',
    'Access-Control-Allow-Origin: *',
    'Access-Control-Allow-Methods: GET, POST, OPTIONS',
    'Access-Control-Allow-Headers: Content-Type',
    'Connection: close',
    '',
    '',
  ].join("\r\n")
  sock.write(headers)
  sock.write(body) unless head_only
end

def send_json(sock, status_code, status_text, payload)
  body = JSON.generate(payload)
  send_response(sock, status_code, status_text, 'application/json; charset=utf-8', body)
end

def parse_query(raw_query)
  return {} if raw_query.nil? || raw_query.empty?

  URI.decode_www_form(raw_query).each_with_object({}) do |(k, v), acc|
    acc[k] = v
  end
rescue StandardError
  {}
end

def active_players(room)
  room[:players].reject { |p| p[:left] }
end

def competing_players(room)
  room[:players].reject { |p| p[:left] || (!room[:host_plays] && p[:is_host]) }
end

def advance_room_if_ready!(room)
  return unless room[:status] == 'playing' && room[:round_resolved_at]

  now = Time.now.to_f
  return if (now - room[:round_resolved_at]) < ROUND_ADVANCE_DELAY

  if room[:current_index] + 1 >= room[:questions].length
    room[:status] = 'finished'
    room[:round_resolved_at] = nil
    room[:finished_at] = now
  else
    room[:current_index] += 1
    room[:question_started_at] = now
    room[:round_resolved_at] = nil
  end
end

def check_round_completion!(room)
  return unless room[:status] == 'playing'
  return if room[:round_resolved_at]

  q_idx = room[:current_index]
  competitors = competing_players(room)
  return if competitors.empty?

  if competitors.all? { |p| p[:submissions].key?(q_idx) }
    room[:round_resolved_at] = Time.now.to_f
  end
end

def serialize_room(room, include_questions: false, player_id: nil)
  q_idx = room[:current_index]
  competitors = competing_players(room)
  submitted_count = competitors.count { |p| p[:submissions].key?(q_idx) }
  host_player = room[:players].find { |p| p[:is_host] }

  ranked_players = room[:players]
    .reject { |p| (!room[:host_plays] && p[:is_host]) || (p[:left] && p[:score].zero? && p[:answered].zero?) }
    .map do |p|
      {
        id: p[:id],
        name: p[:name],
        isHost: p[:is_host],
        score: p[:score],
        correctCount: p[:correct_count],
        answeredCount: p[:answered],
        submittedCurrent: p[:submissions].key?(q_idx),
        left: p[:left],
      }
    end
    .sort_by { |p| [-p[:score], -p[:correctCount], p[:name].downcase] }

  active_q = room[:questions][q_idx]

  payload = {
    code: room[:code],
    mode: room[:mode],
    questionMode: room[:question_mode],
    hostPlays: room[:host_plays],
    hostName: host_player ? host_player[:name] : 'Host',
    maxPlayers: room[:max_players],
    status: room[:status],
    gameVersion: room[:game_version],
    countryId: room[:country_id],
    countryFlag: room[:country_flag],
    countryLabel: room[:country_label],
    yearId: room[:year_id],
    yearLabel: room[:year_label],
    topic: room[:topic],
    difficulty: room[:difficulty],
    difficultyLabel: room[:difficulty_label],
    currentIndex: q_idx,
    totalQuestions: room[:questions].length,
    currentSubtopic: active_q ? active_q['subtopic'] : nil,
    currentPrompt: (room[:question_mode] == 'same' && active_q) ? active_q['prompt'] : nil,
    activeCount: competitors.length,
    submittedCount: submitted_count,
    roundAdvancing: !room[:round_resolved_at].nil?,
    players: ranked_players,
  }
  if include_questions
    if room[:question_mode] == 'unique' && player_id && room[:player_questions][player_id]
      payload[:questions] = room[:player_questions][player_id]
    else
      payload[:questions] = room[:questions]
    end
  end
  payload
end

def prune_old_rooms!
  cutoff = Time.now.to_f - 7200
  ROOMS.delete_if { |_code, room| room[:updated_at] < cutoff }
end

def read_http_request(sock)
  req_line = sock.gets
  return nil unless req_line

  headers = {}
  while (line = sock.gets)
    break if line == "\r\n" || line == "\n"
    key, val = line.split(':', 2)
    headers[key.strip.downcase] = val.strip if key && val
  end

  len = headers['content-length'].to_i
  body = len > 0 ? sock.read(len).to_s : ''
  method, raw_target = req_line.split(' ', 3)
  path, raw_query = raw_target.to_s.split('?', 2)
  [method.to_s.upcase, path.to_s, parse_query(raw_query), body]
end

server = TCPServer.new(host, port)
puts "Maths Raceway running at http://#{host}:#{port}"
puts 'Press Ctrl+C to stop.'
$stdout.flush

loop do
  client = server.accept
  Thread.new(client) do |sock|
    begin
      parsed = read_http_request(sock)
      next unless parsed

      method, path, query, raw_body = parsed

      if method == 'OPTIONS'
        send_response(sock, 204, 'No Content', 'text/plain', '')
        next
      end

      if path.start_with?('/api/')
        json_body = raw_body.empty? ? {} : (JSON.parse(raw_body) rescue nil)
        if json_body.nil?
          send_json(sock, 400, 'Bad Request', { error: 'Invalid JSON request body.' })
          next
        end

        if method == 'POST' && path == '/api/rooms'
          mode = json_body['mode'] == 'group' ? 'group' : 'duel'
          max_players = mode == 'group' ? 30 : 2
          question_mode = (mode == 'group' && json_body['questionMode'] == 'unique') ? 'unique' : 'same'
          host_name = json_body['hostName'].to_s.strip[0, 24]
          host_name = 'Host' if host_name.empty?
          questions = json_body['questions']

          if !questions.is_a?(Array) || questions.empty?
            send_json(sock, 400, 'Bad Request', { error: 'Missing quiz questions.' })
            next
          end

          result = ROOMS_MUTEX.synchronize do
            prune_old_rooms!
            code = generate_room_code
            player_id = SecureRandom.hex(8)
            now = Time.now.to_f
            room = {
              code: code,
              mode: mode,
              question_mode: question_mode,
              host_plays: true,
              max_players: max_players,
              status: 'lobby',
              game_version: 1,
              country_id: json_body['countryId'].to_s,
              country_flag: json_body['countryFlag'].to_s,
              country_label: json_body['countryLabel'].to_s,
              year_id: json_body['yearId'].to_s,
              year_label: json_body['yearLabel'].to_s,
              topic: json_body['topic'].to_s,
              difficulty: json_body['difficulty'].to_s,
              difficulty_label: json_body['difficultyLabel'].to_s,
              questions: questions,
              player_questions: {},
              current_index: 0,
              question_started_at: nil,
              round_resolved_at: nil,
              updated_at: now,
              players: [
                {
                  id: player_id,
                  name: host_name,
                  is_host: true,
                  score: 0,
                  correct_count: 0,
                  answered: 0,
                  submissions: {},
                  left: false,
                  last_seen: now,
                },
              ],
            }
            ROOMS[code] = room
            { code: code, playerId: player_id, room: serialize_room(room, include_questions: true, player_id: player_id) }
          end

          send_json(sock, 200, 'OK', result)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/join$}))
          code = m[1].upcase
          name = json_body['name'].to_s.strip[0, 24]
          expected_mode = json_body['expectedMode'].to_s
          if name.empty?
            send_json(sock, 400, 'Bad Request', { error: 'Please enter your name.' })
            next
          end

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil? || room[:status] == 'closed'
              [404, { error: "No active room found for code #{code}." }]
            elsif !expected_mode.empty? && room[:mode] != expected_mode
              label = room[:mode] == 'group' ? 'Group' : '1 vs 1'
              [409, { error: "Code #{code} is for a #{label} room." }]
            elsif room[:status] != 'lobby'
              [409, { error: 'This sprint has already started.' }]
            elsif competing_players(room).length >= room[:max_players]
              [409, { error: "Room #{code} is full (#{room[:max_players]}/#{room[:max_players]} players)." }]
            else
              # Prevent duplicate names cleanly by appending a short number if needed
              existing_names = competing_players(room).map { |p| p[:name].downcase }
              final_name = name
              suffix = 2
              while existing_names.include?(final_name.downcase)
                final_name = "#{name[0, 20]} (#{suffix})"
                suffix += 1
              end

              player_id = SecureRandom.hex(8)
              now = Time.now.to_f
              room[:players] << {
                id: player_id,
                name: final_name,
                is_host: false,
                score: 0,
                correct_count: 0,
                answered: 0,
                submissions: {},
                left: false,
                last_seen: now,
              }
              room[:updated_at] = now
              [200, { code: code, playerId: player_id, room: serialize_room(room, include_questions: true) }]
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'GET' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)$}))
          code = m[1].upcase
          player_id = query['playerId'].to_s
          known_version = query['version'].to_i

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil?
              [404, { error: 'Room not found.' }]
            else
              now = Time.now.to_f
              player = room[:players].find { |p| p[:id] == player_id }
              player[:last_seen] = now if player
              room[:updated_at] = now
              advance_room_if_ready!(room)
              include_q = known_version != room[:game_version]
              [200, { room: serialize_room(room, include_questions: include_q, player_id: player_id) }]
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/host-mode$}))
          code = m[1].upcase
          player_id = json_body['playerId'].to_s
          requested_host_plays = json_body.key?('hostPlays') ? !!json_body['hostPlays'] : true

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil?
              [404, { error: 'Room not found.' }]
            else
              caller = room[:players].find { |p| p[:id] == player_id }
              if caller.nil? || !caller[:is_host]
                [403, { error: 'Only the host can change host mode.' }]
              elsif room[:mode] != 'group'
                [409, { error: 'Host-only leaderboard mode is only available in Group sprints.' }]
              elsif room[:status] != 'lobby'
                [409, { error: 'Cannot change host mode after the sprint has started.' }]
              elsif requested_host_plays && !room[:host_plays] && competing_players(room).length >= room[:max_players]
                [409, { error: 'Room already has 30 players — keep Live Leaderboard Only or remove a player.' }]
              else
                room[:host_plays] = requested_host_plays
                room[:updated_at] = Time.now.to_f
                [200, { room: serialize_room(room, player_id: player_id) }]
              end
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/start$}))
          code = m[1].upcase
          player_id = json_body['playerId'].to_s
          new_questions = json_body['questions']
          new_player_questions = json_body['playerQuestions']

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil?
              [404, { error: 'Room not found.' }]
            else
              caller = room[:players].find { |p| p[:id] == player_id }
              if caller.nil? || !caller[:is_host]
                [403, { error: 'Only the host can start the sprint.' }]
              else
                if room[:mode] == 'group' && json_body.key?('hostPlays')
                  desired_host_plays = !!json_body['hostPlays']
                  unless desired_host_plays && !room[:host_plays] && competing_players(room).length >= room[:max_players]
                    room[:host_plays] = desired_host_plays
                  end
                end
                min_players = (room[:mode] == 'group' && !room[:host_plays]) ? 1 : 2
                if competing_players(room).length < min_players
                  msg = room[:host_plays] ? 'Wait for at least 1 player to join before starting.' : 'Wait for at least 1 player to join before starting.'
                  [409, { error: msg }]
                else
                  if new_player_questions.is_a?(Hash) && !new_player_questions.empty?
                    room[:player_questions] = new_player_questions
                    room[:game_version] += 1
                  elsif new_questions.is_a?(Array) && !new_questions.empty?
                    room[:questions] = new_questions
                    room[:player_questions] = {}
                    room[:game_version] += 1
                  elsif room[:status] == 'finished'
                    room[:game_version] += 1
                  end

                  now = Time.now.to_f
                  room[:players].reject! { |p| p[:left] }
                  room[:players].each do |p|
                    p[:score] = 0
                    p[:correct_count] = 0
                    p[:answered] = 0
                    p[:submissions] = {}
                    p[:last_seen] = now
                  end
                  room[:status] = 'playing'
                  room[:current_index] = 0
                  room[:question_started_at] = now
                  room[:round_resolved_at] = nil
                  room[:updated_at] = now
                  [200, { room: serialize_room(room, include_questions: true, player_id: player_id) }]
                end
              end
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/answer$}))
          code = m[1].upcase
          player_id = json_body['playerId'].to_s
          q_idx = json_body['questionIndex'].to_i
          points = [0, json_body['points'].to_i].max
          is_correct = !!json_body['isCorrect']

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil?
              [404, { error: 'Room not found.' }]
            elsif room[:status] != 'playing'
              [200, { room: serialize_room(room) }]
            else
              player = room[:players].find { |p| p[:id] == player_id }
              if player.nil?
                [404, { error: 'Player not found in room.' }]
              else
                now = Time.now.to_f
                player[:last_seen] = now
                room[:updated_at] = now
                if q_idx == room[:current_index] && !player[:submissions].key?(q_idx) && !(!room[:host_plays] && player[:is_host])
                  player[:submissions][q_idx] = { points: points, isCorrect: is_correct }
                  player[:score] += points
                  player[:answered] += 1
                  player[:correct_count] += 1 if is_correct
                end
                check_round_completion!(room)
                advance_room_if_ready!(room)
                [200, { room: serialize_room(room) }]
              end
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/advance$}))
          code = m[1].upcase
          player_id = json_body['playerId'].to_s

          status, payload = ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room.nil?
              [404, { error: 'Room not found.' }]
            else
              caller = room[:players].find { |p| p[:id] == player_id }
              if caller.nil? || !caller[:is_host]
                [403, { error: 'Only the host can force advance.' }]
              elsif room[:status] != 'playing'
                [200, { room: serialize_room(room) }]
              else
                q_idx = room[:current_index]
                competing_players(room).each do |p|
                  unless p[:submissions].key?(q_idx)
                    p[:submissions][q_idx] = { points: 0, isCorrect: false }
                    p[:answered] += 1
                  end
                end
                room[:round_resolved_at] = Time.now.to_f - ROUND_ADVANCE_DELAY
                advance_room_if_ready!(room)
                [200, { room: serialize_room(room) }]
              end
            end
          end

          send_json(sock, status, status == 200 ? 'OK' : 'Error', payload)
          next
        end

        if method == 'POST' && (m = path.match(%r{^/api/rooms/([A-Za-z0-9]+)/leave$}))
          code = m[1].upcase
          player_id = json_body['playerId'].to_s

          ROOMS_MUTEX.synchronize do
            room = ROOMS[code]
            if room
              player = room[:players].find { |p| p[:id] == player_id }
              if player
                if player[:is_host] && room[:status] == 'lobby'
                  room[:status] = 'closed'
                elsif room[:status] == 'lobby'
                  room[:players].reject! { |p| p[:id] == player_id }
                else
                  player[:left] = true
                  check_round_completion!(room)
                  advance_room_if_ready!(room)
                end
                room[:updated_at] = Time.now.to_f
              end
            end
          end

          send_json(sock, 200, 'OK', { ok: true })
          next
        end

        send_json(sock, 404, 'Not Found', { error: 'Unknown API endpoint.' })
        next
      end

      # Static file handling
      path = '/index.html' if path.empty? || path == '/'
      rel = path.sub(%r{^/+}, '')
      target = File.expand_path(rel, root)

      if !target.start_with?(root + '/') && target != root
        send_response(sock, 403, 'Forbidden', 'text/plain', 'Forbidden')
      elsif File.file?(target)
        body = File.binread(target)
        ext = File.extname(target)
        mime = MIME[ext] || 'application/octet-stream'
        send_response(sock, 200, 'OK', mime, body, head_only: method == 'HEAD')
      else
        send_response(sock, 404, 'Not Found', 'text/plain', 'Not Found')
      end
    rescue StandardError => e
      warn e.message
    ensure
      sock.close rescue nil
    end
  end
end
