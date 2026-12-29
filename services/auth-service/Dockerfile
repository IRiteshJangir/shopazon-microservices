# Node.js ka lightweight Alpine version use kar rahe hain
FROM node:20-alpine

# Container ke andar working directory
WORKDIR /app

# Pehle package.json copy karein (caching fast hoti hai)
COPY package*.json ./

# Dependencies install karein
RUN npm install

# Baaki saara code copy karein
COPY . .

# Auth Service ka port expose karein
EXPOSE 8001

# Container start hone par ye command chalegi
CMD ["npm", "run", "dev"]