import { MigrationInterface, QueryRunner } from 'typeorm';

export class Initial1796035401633 implements MigrationInterface {
  name = 'Initial1796035401633';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "category" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_23c05c292c439d77b0de816b500" UNIQUE ("name"), CONSTRAINT "PK_9c4e4a89e3674fc9f382d733f03" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "blog" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying NOT NULL, "link" character varying NOT NULL, "rss" character varying NOT NULL, "icon" character varying, "refreshedAt" TIMESTAMP WITH TIME ZONE, "categoryId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_1858991ad2efff69e27924707ec" UNIQUE ("rss"), CONSTRAINT "PK_85c6532ad065a448e9de7638571" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "article" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "date" TIMESTAMP WITH TIME ZONE NOT NULL, "link" character varying NOT NULL, "content" text NOT NULL, "read" boolean NOT NULL DEFAULT false, "blogId" uuid NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_40808690eb7b915046558c0f81b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX "IDX_1982c5bcd8130a27bc38391402" ON "article"  ("date") `);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_37294c1f7831461b8614f57337" ON "article"  ("blogId", "link") `);
    await queryRunner.query(
      `ALTER TABLE "blog" ADD CONSTRAINT "FK_2585c11fedee21900a332b554a6" FOREIGN KEY ("categoryId") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "article" ADD CONSTRAINT "FK_35206678943850045da0f6dcbf2" FOREIGN KEY ("blogId") REFERENCES "blog"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "article" DROP CONSTRAINT "FK_35206678943850045da0f6dcbf2"`);
    await queryRunner.query(`ALTER TABLE "blog" DROP CONSTRAINT "FK_2585c11fedee21900a332b554a6"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_37294c1f7831461b8614f57337"`);
    await queryRunner.query(`DROP INDEX "public"."IDX_1982c5bcd8130a27bc38391402"`);
    await queryRunner.query(`DROP TABLE "article"`);
    await queryRunner.query(`DROP TABLE "blog"`);
    await queryRunner.query(`DROP TABLE "category"`);
  }
}
