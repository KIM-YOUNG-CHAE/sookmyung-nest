-- CreateTable
CREATE TABLE `tbl_board` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `boardType` ENUM('NOTICE', 'NEWS', 'GALLERY', 'FAQ') NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NOT NULL,
    `writer` VARCHAR(191) NOT NULL,
    `topNoticeYn` BOOLEAN NOT NULL DEFAULT false,
    `noticeStartDt` VARCHAR(191) NULL,
    `noticeEndDt` VARCHAR(191) NULL,
    `category` VARCHAR(191) NULL,
    `fileUrl` VARCHAR(191) NULL,
    `thumbUrl` VARCHAR(191) NULL,
    `memberId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `tbl_academic_schedule` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `content` TEXT NULL,
    `startDate` VARCHAR(191) NOT NULL,
    `endDate` VARCHAR(191) NULL,
    `category` VARCHAR(191) NULL,
    `memberId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tbl_board` ADD CONSTRAINT `tbl_board_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `tbl_member`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `tbl_academic_schedule` ADD CONSTRAINT `tbl_academic_schedule_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `tbl_member`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
