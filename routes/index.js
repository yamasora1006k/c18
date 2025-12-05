var express = require('express');
var { PrismaClient } = require('@prisma/client');
var router = express.Router();

const prisma = new PrismaClient();

// GET /: 全投稿表示
router.get('/', async function (req, res, next) {
  try {
    const posts = await prisma.BlogPost.findMany({
      orderBy: { date: 'desc' },
    });
    const today = new Date().toISOString().slice(0, 10);
    res.render('index', {
      title: 'My Blog',
      posts,
      today,
      message: posts.length ? '' : 'まだ投稿がありません。',
    });
  } catch (error) {
    next(error);
  }
});

// POST
router.post('/posts', async function (req, res, next) {
  const { title = '', date = '', content = '' } = req.body;

  try {
    await prisma.BlogPost.create({
      data: {
        title: title.trim(),
        date: date.trim(),
        content: content.trim(),
      },
    });
    res.redirect('/');
  } catch (error) {
    next(error);
  }
});

// POST /search: タイトルまたは内容にキーワードを含む投稿を検索
router.post('/search', async function (req, res, next) {
  const keyword = (req.body.keyword || '').trim();

  try {
    const results = keyword
      ? await prisma.BlogPost.findMany({
          where: {
            OR: [
              { title: { contains: keyword, mode: 'insensitive' } },
              { content: { contains: keyword, mode: 'insensitive' } },
            ],
          },
          orderBy: { date: 'desc' },
        })
      : [];

    res.render('search', {
      title: '検索結果',
      keyword,
      results,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
