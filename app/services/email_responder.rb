require 'net/imap'
require 'mail'

class EmailResponder
  DEFAULT_FOLDER = 'INBOX'

  def initialize(
    imap_host: ENV.fetch('IMAP_HOST', 'imap.example.com'),
    imap_port: ENV.fetch('IMAP_PORT', '993').to_i,
    imap_ssl: ENV.fetch('IMAP_SSL', 'true') == 'true',
    imap_username: ENV['IMAP_USERNAME'],
    imap_password: ENV['IMAP_PASSWORD'],
    search_folder: ENV.fetch('IMAP_FOLDER', DEFAULT_FOLDER),
    reply_from: ENV.fetch('REPLY_FROM', ENV['SMTP_USERNAME'])
  )
    @imap_host = imap_host
    @imap_port = imap_port
    @imap_ssl = imap_ssl
    @imap_username = imap_username
    @imap_password = imap_password
    @search_folder = search_folder
    @reply_from = reply_from
  end

  def poll_and_respond
    raise 'IMAP credentials missing' if @imap_username.nil? || @imap_password.nil?

    imap = Net::IMAP.new(@imap_host, port: @imap_port, ssl: @imap_ssl)
    imap.login(@imap_username, @imap_password)
    imap.select(@search_folder)

    # Search for unseen messages
    uids = imap.uid_search(['UNSEEN'])

    uids.each do |uid|
      # Skip if we've already responded
      next if EmailResponse.exists?(message_uid: uid.to_s)

      envelope = imap.uid_fetch(uid, ['ENVELOPE', 'BODY.PEEK[]']).first
      raw_source = envelope.attr['BODY[]']
      mail = Mail.read_from_string(raw_source)

      to_address = (mail.reply_to || mail.from).to_a.first
      subject = mail.subject || ''

      # Compose a simple automated response
      response_body = build_auto_response_body(mail)

      Mail.deliver do
        from    @reply_from
        to      to_address
        subject "Re: #{subject}"
        body    response_body
      end

      EmailResponse.create!(
        message_uid: uid.to_s,
        from_address: @reply_from,
        to_address: to_address,
        subject: subject,
        responded_at: Time.now
      )

      # Mark as seen to avoid re-processing
      imap.uid_store(uid, "+FLAGS", [:Seen])
    end
  ensure
    begin
      imap.logout if imap
      imap.disconnect if imap
    rescue StandardError
      # ignore
    end
  end

  private

  def build_auto_response_body(original_mail)
    <<~TEXT
    Hello,

    This is an automated reply confirming we received your email titled "#{original_mail.subject}".
    A member of our team will get back to you shortly.

    Best regards,
    Automated Responder
    TEXT
  end
end
