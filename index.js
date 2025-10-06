const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()
const bodyParser = require('body-parser')

app.use(bodyParser.urlencoded({
  extended: false
}))

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

const users = {}
let userId = 0;

app.post("/api/users", function (req, res) {
  const { username } = req.body;
  users[userId] = username;
  res.json({
    username,
    _id: userId++
  })
}).get("/api/users", function (req, res) {
  const resPayload = [];
  for (const _id in users) resPayload.push({
    _id,
    username: users[_id]
  })
  res.json(resPayload)
})

const exercises = {}

app.post("/api/users/:_id/exercises", function (req, res) {
  let { description, duration, date } = req.body;

  duration = parseInt(duration)

  const { _id } = req.params;
  if (!date) {
    date = new Date();
  } else {
    date = new Date(date)
  }

  const payload = {
    description,
    duration,
    date,
  }
  if (!exercises[_id]) {
    exercises[_id] = [payload]
  } else {
    exercises[_id].push(payload)
  }
  
  res.json({
    username: users[_id],
    _id,
    ...payload,
    date: date.toDateString(),
  })
})

app.get("/api/users/:_id/logs", function (req, res) {
  const { _id } = req.params;
  let { to, from, limit } = req.query;

  from = from ? new Date(from) : undefined;
  to = to ? new Date(to) : undefined;
  limit = limit || exercises[_id].length;
  
  const userExercises = exercises[_id];
  userExercises.sort(function (a, b) {
    if (a.date.getTime() > b.date.getTime()) return -1;
    else if (a.date.getTime() < b.date.getTime()) return 1;
    return 0;
  })

  let exercisesPayload = [];
  for (let i = 0; i < userExercises.length; i++) {
    const ex = userExercises[i]

    if (from && !(ex.date.getTime() >= from.getTime())) {
      continue;
    };

    if (to && !(ex.date.getTime() <= to.getTime())) {
      continue;
    };

    exercisesPayload.push({
      ...ex,
      date: ex.date.toDateString()
    })
  }

  const resPayload = {
    username: users[_id],
    _id,
    count: Math.min(limit, exercisesPayload.length),
    log: exercisesPayload.slice(0, limit)
  }

  if (from) {
    resPayload["from"] = from.toDateString()
  }
  if (to) {
    resPayload["to"] = to.toDateString()
  }

  res.json(resPayload)
})

const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
