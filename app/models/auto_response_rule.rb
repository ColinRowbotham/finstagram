class AutoResponseRule < ActiveRecord::Base
  self.table_name = 'auto_response_rules'

  validates :name, presence: true
  validates :match_type, inclusion: { in: %w[subject_contains body_contains from_equals to_equals] }
  validates :match_value, presence: true
  validates :response_subject, presence: true
  validates :response_body, presence: true
  validates :enabled, inclusion: { in: [true, false] }

  def matches?(email)
    case match_type
    when 'subject_contains'
      (email.subject || '').to_s.downcase.include?(match_value.downcase)
    when 'body_contains'
      (email.body || '').to_s.downcase.include?(match_value.downcase)
    when 'from_equals'
      (email.from_address || '').to_s.downcase == match_value.downcase
    when 'to_equals'
      (email.to_address || '').to_s.downcase == match_value.downcase
    else
      false
    end
  end
end
