class EmailResponse < ActiveRecord::Base
  validates :message_uid, presence: true, uniqueness: true
  validates :from_address, presence: true
  validates :to_address, presence: true
  validates :subject, presence: true
end
