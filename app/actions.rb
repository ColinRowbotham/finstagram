require 'sinatra'

# Root route serves the static HTML from views directory
get '/' do
  content_type 'text/html'
  File.read(File.join(settings.views, 'index.html'))
end

# Simple health check
get '/health' do
  content_type 'application/json'
  '{"status":"ok"}'
end
