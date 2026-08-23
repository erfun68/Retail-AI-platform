FROM node:22-alpine
WORKDIR /app
COPY retail-ai-shared-core ./retail-ai-shared-core
COPY retail-ai-mobile-voice-demo-1.0.0 ./retail-ai-mobile-voice-demo-1.0.0
ENV NODE_ENV=production
EXPOSE 8787
CMD ["node", "retail-ai-mobile-voice-demo-1.0.0/server/src/server.mjs"]
