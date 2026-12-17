-- CreateTable
CREATE TABLE "main_emergencytypes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "market" TEXT NOT NULL,
    "marker_color" TEXT NOT NULL DEFAULT 'red',
    "area_1" INTEGER NOT NULL DEFAULT 0,
    "area_2" INTEGER NOT NULL DEFAULT 0,
    "area_3" INTEGER NOT NULL DEFAULT 0
);
