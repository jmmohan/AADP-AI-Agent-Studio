import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  defaultModel: process.env.DEFAULT_MODEL || 'claude-sonnet-4-20250514'
};

export function hasAnthropicKey() {
  return Boolean(config.anthropicApiKey && config.anthropicApiKey.trim());
}
