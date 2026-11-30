import 'dotenv/config';
import { DatabaseService } from '../src/database.service.js';

const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://skill_library:skill_library@127.0.0.1:5432/skill_library';
const database = new DatabaseService(databaseUrl);

async function seed(): Promise<void> {
  await database.connect();
  await database.createOrUpdateUser('github-dev-user', {
    name: 'Development User',
    email: 'developer@example.test'
  });

  const existing = await database.getAllSkills('github-dev-user');
  if (!existing.some((skill) => skill.name === 'Example Personal Skill')) {
    await database.createSkill({
      name: 'Example Personal Skill',
      description: 'Local development seed data',
      category: 'custom',
      content: '# Example Personal Skill\n\nUse this record to exercise personal skill sync.',
      tags: ['development', 'example'],
      isPublic: false,
      reviewStatus: 'draft'
    }, 'github-dev-user');
  }
}

seed()
  .finally(async () => database.disconnect())
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
