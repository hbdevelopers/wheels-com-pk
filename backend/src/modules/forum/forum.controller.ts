// backend/src/modules/forum/forum.controller.ts
import {
  Controller, Get, Post, Delete, Body, Param,
  Query, UseGuards, HttpCode, HttpStatus, ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { OptionalJwtGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { IsString, IsOptional, Length, IsArray } from 'class-validator';

class CreatePostDto {
  @IsString() @Length(10, 300) title: string;
  @IsString() @Length(20, 5000) body: string;
  @IsString() category: string;
  @IsOptional() @IsArray() tags?: string[];
}

class CreateReplyDto {
  @IsString() @Length(2, 2000) body: string;
}

@ApiTags('Forum')
@Controller('forum')
export class ForumController {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  @Get('posts')
  @UseGuards(OptionalJwtGuard)
  async getPosts(@Query('category') category?: string, @Query('q') q?: string, @Query('sort') sort = 'latest', @Query('page') page = 1, @Query('limit') limit = 20) {
    const offset = (+page - 1) * +limit;
    let where = `WHERE fp.deleted_at IS NULL`;
    const params: any[] = [];

    if (category && category !== 'all') { where += ` AND fp.category = $${params.length + 1}`; params.push(category); }
    if (q) { where += ` AND (fp.title ILIKE $${params.length + 1} OR fp.body ILIKE $${params.length + 1})`; params.push(`%${q}%`); }

    const orderBy = sort === 'popular' ? 'fp.likes_count DESC, fp.view_count DESC' : 'fp.is_pinned DESC, fp.created_at DESC';
    params.push(+limit, offset);

    const [posts, [{ total }]] = await Promise.all([
      this.db.query(`SELECT fp.*, u.full_name as author_name, u.avatar_url as author_avatar FROM forum_posts fp JOIN users u ON u.id = fp.author_id ${where} ORDER BY ${orderBy} LIMIT $${params.length - 1} OFFSET $${params.length}`, params),
      this.db.query(`SELECT COUNT(*) as total FROM forum_posts fp ${where}`, params.slice(0, -2)),
    ]);

    return { data: posts, meta: { total: +total, page: +page, limit: +limit } };
  }

  @Get('posts/:id')
  @UseGuards(OptionalJwtGuard)
  async getPost(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('id') userId?: string) {
    const [post] = await this.db.query(`SELECT fp.*, u.full_name as author_name FROM forum_posts fp JOIN users u ON u.id = fp.author_id WHERE fp.id = $1 AND fp.deleted_at IS NULL`, [id]);
    if (!post) throw new Error('Post not found');
    await this.db.query('UPDATE forum_posts SET view_count = view_count + 1 WHERE id = $1', [id]);
    const replies = await this.db.query(`SELECT fr.*, u.full_name as author_name FROM forum_replies fr JOIN users u ON u.id = fr.author_id WHERE fr.post_id = $1 AND fr.deleted_at IS NULL ORDER BY fr.created_at ASC`, [id]);
    return { ...post, replies };
  }

  @Post('posts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createPost(@CurrentUser('id') userId: string, @Body() dto: CreatePostDto) {
    const [post] = await this.db.query(`INSERT INTO forum_posts (id, author_id, title, body, category, tags) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`, [uuidv4(), userId, dto.title, dto.body, dto.category, JSON.stringify(dto.tags || [])]);
    return post;
  }

  @Post('posts/:id/like')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  async toggleLike(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('id') userId: string) {
    const [existing] = await this.db.query('SELECT 1 FROM forum_likes WHERE post_id = $1 AND user_id = $2', [id, userId]);
    if (existing) {
      await this.db.query('DELETE FROM forum_likes WHERE post_id=$1 AND user_id=$2', [id, userId]);
      await this.db.query('UPDATE forum_posts SET likes_count = likes_count - 1 WHERE id=$1', [id]);
      return { liked: false };
    }
    await this.db.query('INSERT INTO forum_likes (post_id, user_id) VALUES ($1,$2)', [id, userId]);
    await this.db.query('UPDATE forum_posts SET likes_count = likes_count + 1 WHERE id=$1', [id]);
    return { liked: true };
  }

  @Post('posts/:id/replies')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createReply(@Param('id', ParseUUIDPipe) postId: string, @CurrentUser('id') userId: string, @Body() dto: CreateReplyDto) {
    const [reply] = await this.db.query('INSERT INTO forum_replies (id, post_id, author_id, body) VALUES ($1,$2,$3,$4) RETURNING *', [uuidv4(), postId, userId, dto.body]);
    await this.db.query('UPDATE forum_posts SET replies_count = replies_count + 1 WHERE id=$1', [postId]);
    return reply;
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePost(@Param('id', ParseUUIDPipe) id: string, @CurrentUser('id') userId: string, @CurrentUser('role') role: string) {
    const [post] = await this.db.query('SELECT author_id FROM forum_posts WHERE id=$1', [id]);
    if (!post) throw new Error('Post not found');
    if (post.author_id !== userId && !['admin', 'moderator'].includes(role)) throw new Error('Forbidden');
    await this.db.query('UPDATE forum_posts SET deleted_at=NOW() WHERE id=$1', [id]);
  }
}
