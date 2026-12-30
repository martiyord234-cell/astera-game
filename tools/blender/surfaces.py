def surfaceKind(n,c):
    c=c[:6]
    if c in ('f6c268','eaa848','ffcd68','d79848','e5a450','ffd594','ffcb77','bc763c','e5f1fc','a9a9bb','b98143','a57a48','dca657','e9bd7a','464158','b79664'):return 3
    if n in ('Dawnglass','Maple','Dawnstar','Tide','Gauntlet','Raiken','LuckyCharm'):return 3
    if n in ('SilkLink','SilkEnd') and c not in ('ffc65a','ffd780'):return 4
    if n in ('Jacket','Coat','Thigh','Arm1','Arm-1','Glove','Boot','Ribbon'):
        if c in ('74f4ff','ffcead','1ac5de'):return 10
        if n in ('Boot','Glove') or c in ('a75e37','442541','774038','ae5539'):return 7
        return 4
    if n in ('Bloom','Grove','BloomL','GroveL'):return 8 if c in ('533044','3f3842') else 10
    if n in ('Paving','Cliff','Bluff','Spire','Pebble','Beacon'):return 1
    if n=='Kitsura' and c in ('fff1cc','fff5dc','923144','c93c31','e5393b'):return 5
    if n=='Arena':return 2
    if n=='Azalea':return 5 if c in ('216388','184567','fff1ce','52bac4') else 10
    if n in ('Inn','SkyTemple','SkyTempleL','InnL','Forge','Bridge','Fence','Gate','Lamp','Chest','Bell','Pot','Cart'):
        if c in ('263861','3383a1','245377','343653','1b4860'):return 5
        if c in ('768095','837888','746578','384050','625664','4c4651'):return 1
        if c in ('ffda65','ffb662','ff5730','ff6f24','fa3425','ffd670','74f4ff'):return 10
        if c in ('148eaa','ffe7b6','e5393b','1c4670','774190','ab2946','da433d','af3242','ef6254'):return 4
        return 0
    return 10
