# --- Stage 1: Build Stage ---
FROM node:18-alpine AS builder
WORKDIR /app

# Copy package.json and package-lock.json to leverage Docker cache
COPY package*.json ./

# --- DEBUGGING STEP ---
# Print the contents of package.json to the build logs
RUN echo "--- Contents of package.json ---" && cat package.json && echo "------------------------"

# Install app dependencies
RUN npm install

# Copy the rest of the application source code
COPY ./src ./src


# --- Stage 2: Production Stage ---
FROM node:18-alpine
WORKDIR /app
ENV NODE_ENV=production

# Copy dependencies and source code from the builder stage
COPY --from=builder /app .

# Expose the port the app runs on
EXPOSE 5000

# Define the command to run the application
CMD ["node", "src/app.js"]