# MiniTest App (MERN)

Students sign up, take a 10-question timed test (10 minutes, auto-submit), see a graded review, and browse past attempts. Admins can add and delete questions.




# 1. API
 # set MONGO_URI and a long JWT_SECRET
cd server
add .env file 
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mini-test
JWT_SECRET=your jwt secret
CLIENT_URL=http://localhost:5173

npm install              
npm run seed                # adds 12 sample questions
npm run dev                 # http://localhost:5000




# 2. Web app 
cd client
npm install
npm run dev               



