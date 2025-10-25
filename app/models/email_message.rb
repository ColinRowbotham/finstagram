class EmailMessage < ActiveRecord::Base
  self.table_name = 'email_messages'

  enum direction: { inbound: 0, outbound: 1 }

  validates :subject, presence: true
  validates :from_address, presence: true
  validates :to_address, presence: true
  validates :direction, presence: true
end
