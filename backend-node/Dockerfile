# FROM node:18
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# EXPOSE 5000
# CMD ["node", "server.js"]

# Stage 1: Build app
# FROM node:18 AS build

# WORKDIR /app

# COPY package*.json ./
# RUN npm install

# COPY . .


# # Stage 2: Run app
# FROM node:18-alpine

# WORKDIR /app

# COPY --from=build /app ./

# EXPOSE 5000

# CMD ["node", "server.js"]  # or your entry file, e.g. app.js
FROM node:18 AS build

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

FROM node:18-alpine
WORKDIR /app
COPY --from=build /app ./
EXPOSE 5000
CMD ["node", "server.js"]
