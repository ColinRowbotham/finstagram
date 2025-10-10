FROM ruby:2.6.7

# Install dependencies for sqlite3 gem
RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential libsqlite3-dev \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install gems first to leverage layer caching
COPY Gemfile Gemfile
RUN gem install bundler \
  && bundle install

# Copy application
COPY . .

EXPOSE 3000

# Entrypoint will run migrations before starting the server
COPY bin/entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
ENTRYPOINT ["/entrypoint.sh"]

CMD ["bundle", "exec", "puma", "-p", "3000", "-e", "development", "-w", "1", "-t", "5:5"]
