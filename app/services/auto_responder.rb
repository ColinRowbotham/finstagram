require 'mail'

class AutoResponder
  def initialize(mailer: Mail, smtp_settings: default_smtp_settings)
    @mailer = mailer
    @smtp_settings = smtp_settings
    configure_mail
  end

  def process_incoming(email_message)
    return unless email_message.inbound?

    rule = AutoResponseRule.where(enabled: true).detect { |r| r.matches?(email_message) }
    return unless rule

    send_response(email_message, rule)
  end

  private

  def configure_mail
    @mailer.defaults do
      delivery_method :smtp, @smtp_settings
    end
  end

  def send_response(incoming_email, rule)
    response = @mailer.new do
      from    incoming_email.to_address
      to      incoming_email.from_address
      subject rule.response_subject
      text_part do
        body rule.response_body
      end
    end

    response.deliver!

    EmailMessage.create!(
      direction: :outbound,
      subject: rule.response_subject,
      body: rule.response_body,
      from_address: incoming_email.to_address,
      to_address: incoming_email.from_address
    )
  end

  def default_smtp_settings
    {
      address: ENV.fetch('SMTP_ADDRESS', 'localhost'),
      port: ENV.fetch('SMTP_PORT', 1025).to_i,
      user_name: ENV['SMTP_USERNAME'],
      password: ENV['SMTP_PASSWORD'],
      authentication: ENV.fetch('SMTP_AUTH', 'plain').to_sym,
      enable_starttls_auto: ENV.fetch('SMTP_STARTTLS', 'false') == 'true'
    }
  end
end
