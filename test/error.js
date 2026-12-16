const parallel = require('../')
const test = require('tape')

test('functions that return errors (array)', function (t) {
  t.plan(3)

  const tasks = [
    function (cb) {
      t.pass('cb 1')
      cb(new Error('oops'))
    },
    function (cb) {
      setTimeout(function () {
        t.pass('cb 2')
        cb(null, 2)
      }, 100)
    }
  ]

  parallel(tasks, function (err) {
    t.ok(err instanceof Error)
  })
})

test('functions that return errors (object)', function (t) {
  t.plan(3)

  const tasks = {
    one: function (cb) {
      t.pass('cb 1')
      cb(new Error('oops'))
    },
    two: function (cb) {
      setTimeout(function () {
        t.pass('cb 2')
        cb(null, 2)
      }, 100)
    }
  }

  parallel(tasks, function (err) {
    t.ok(err instanceof Error)
  })
})

test('functions that return errors (object) w/ partial results', function (t) {
  t.plan(4)

  const tasks = {
    one: function (cb) {
      t.pass('cb 1')
      cb(null, 1)
    },
    two: function (cb) {
      setTimeout(function () {
        t.pass('cb 2')
        cb(new Error('oops'))
      }, 100)
    }
  }

  parallel(tasks, function (err, results) {
    t.ok(err instanceof Error)
    t.deepEqual(results, { one: 1, two: undefined })
  })
})

test('array of functions that produce multiple errors', function (t) {
  const tasks = [
    function (cb) {
      cb(new Error('a'))
    },
    function (cb) {
      cb(new Error('b'))
    }
  ]
  parallel(tasks, function (err) {
    t.ok(err.message === 'a', 'only observes the first error')
    t.end()
  })
})

test('the final callback can cancel a pending task without running again', function (t) {
  let failFirstTask
  let cancelSecondTask
  const errors = []
  const failure = new Error('first task failed')

  parallel([
    function (cb) { failFirstTask = cb },
    function (cb) { cancelSecondTask = cb }
  ], function (err) {
    errors.push(err)
    if (errors.length === 1) cancelSecondTask(new Error('second task cancelled'))
  })

  failFirstTask(failure)
  t.equal(errors.length, 1, 'only calls the final callback once')
  t.equal(errors[0], failure, 'reports the first task error')
  t.end()
})
