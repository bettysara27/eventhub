# Start from a small Linux image that already has Node.js installed
FROM node:20-alpine

# Work inside a folder called /app in the container
WORKDIR /app

# Copy the package files first and install the libraries (Express)
COPY package*.json ./
RUN npm install --omit=dev

# Copy the rest of the code (server.js)
COPY . .

# Document that the app uses port 5000
EXPOSE 5000

# The command that runs when the container starts
CMD ["node", "server.js"]