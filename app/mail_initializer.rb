require 'mail'

Mail.defaults do
  delivery_method :smtp, {
    address:              ENV.fetch('SMTP_ADDRESS', 'smtp.example.com'),
    port:                 ENV.fetch('SMTP_PORT', '587').to_i,
    user_name:            ENV['SMTP_USERNAME'],
    password:             ENV['SMTP_PASSWORD'],
    authentication:       ENV.fetch('SMTP_AUTH', 'plain').to_sym,
    enable_starttls_auto: ENV.fetch('SMTP_STARTTLS', 'true') == 'true'
  }
end
