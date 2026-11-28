/* ===========================================================================
   pantrydb.js — the searchable food catalogue.

   foods.js holds the small set the meal planner builds plans from. This is the
   wider list you search when logging what you actually ate: everyday foods,
   restaurant staples, drinks, snacks.

   Values are per the unit named in each row, rounded from USDA FoodData
   Central entries. `alt` gives the other ways people measure the thing — one
   cup, one ounce, one slice — so a quantity can be entered the way it was
   eaten rather than converted in your head.

       alt: [{ l: 'cup cooked', m: 158 }]   // 1 cup cooked = 158 base units (g)
   =========================================================================== */
window.FIT = window.FIT || {};
FIT.PANTRY = (() => {
  'use strict';

  /* g = grams in one base unit, for display only.  Macros are per base unit. */
  const G = (name, kcal, p, c, f, na, fib, sug, alt, tags) => ({
    name, unit: 'g', g: 1, step: 10,
    kcal: kcal / 100, p: p / 100, c: c / 100, f: f / 100,
    na: na / 100, fib: fib / 100, sug: sug / 100,
    alt: alt || null, tags: tags || []
  });
  /* `alc` is grams of alcohol. Alcohol carries 7 kcal/g and is not protein,
     carbohydrate or fat, so a drink's calories legitimately exceed what its
     macros add up to. Recording it keeps the day's arithmetic honest. */
  const U = (name, unit, grams, kcal, p, c, f, na, fib, sug, opts) => Object.assign({
    name, unit, g: grams, kcal, p, c, f, na, fib, sug, int: true, tags: []
  }, opts || {});

  /* ---------------------------------------------------------------- */
  const DB = {
    /* ---- poultry, meat, fish (per 100 g, cooked) ---- */
    pd_chicken_breast:  G('Chicken breast, grilled, skinless', 165, 31, 0, 3.6, 74, 0, 0, [{ l: 'breast (174 g)', m: 174 }, { l: 'oz', m: 28 }], ['protein', 'meat']),
    pd_chicken_thigh:   G('Chicken thigh, roasted', 209, 26, 0, 11, 86, 0, 0, [{ l: 'thigh (111 g)', m: 111 }], ['protein', 'meat']),
    pd_chicken_wing:    G('Chicken wings, baked', 290, 27, 0, 19.5, 82, 0, 0, [{ l: 'wing (34 g)', m: 34 }], ['protein', 'meat']),
    pd_chicken_fried:   G('Fried chicken, breast, breaded', 285, 27, 9, 15, 490, 0.5, 0, [{ l: 'piece (140 g)', m: 140 }], ['protein', 'meat']),
    pd_turkey_breast:   G('Turkey breast, roasted', 135, 30, 0, 1, 56, 0, 0, [{ l: 'oz', m: 28 }], ['protein', 'meat']),
    pd_turkey_ground:   G('Ground turkey 93/7, cooked', 176, 24, 0, 8.5, 78, 0, 0, null, ['protein', 'meat']),
    pd_beef_80:         G('Ground beef 80/20, cooked', 254, 26, 0, 16, 76, 0, 0, null, ['protein', 'meat']),
    pd_beef_90:         G('Ground beef 90/10, cooked', 196, 26, 0, 10, 75, 0, 0, null, ['protein', 'meat']),
    pd_steak_ny:        G('New York strip steak, grilled', 243, 27, 0, 14, 57, 0, 0, [{ l: 'steak (227 g)', m: 227 }, { l: 'oz', m: 28 }], ['protein', 'meat']),
    pd_steak_filet:     G('Filet mignon, grilled', 212, 30, 0, 10, 56, 0, 0, [{ l: 'oz', m: 28 }], ['protein', 'meat']),
    pd_brisket:         G('Beef brisket, smoked', 288, 27, 0, 19, 390, 0, 0, [{ l: 'oz', m: 28 }], ['protein', 'meat']),
    pd_pork_chop:       G('Pork chop, grilled', 231, 28, 0, 12, 62, 0, 0, [{ l: 'chop (130 g)', m: 130 }], ['protein', 'meat']),
    pd_bacon:           U('Bacon, pan-fried', 'slice', 10, 54, 3.8, 0.1, 4.2, 194, 0, 0, { tags: ['protein', 'meat'] }),
    pd_sausage_link:    U('Breakfast sausage link', 'link', 26, 92, 5, 0.6, 8, 206, 0, 0, { tags: ['protein', 'meat'] }),
    pd_ham:             G('Ham, sliced deli', 145, 21, 1.5, 5.5, 1200, 0, 1, [{ l: 'slice (28 g)', m: 28 }], ['protein', 'meat']),
    pd_shrimp:          G('Shrimp, cooked', 99, 24, 0.2, 0.3, 111, 0, 0, [{ l: 'oz', m: 28 }], ['protein', 'fish']),
    pd_tilapia:         G('Tilapia, baked', 128, 26, 0, 2.7, 56, 0, 0, [{ l: 'fillet (87 g)', m: 87 }], ['protein', 'fish']),
    pd_cod:             G('Cod, baked', 105, 23, 0, 0.9, 78, 0, 0, null, ['protein', 'fish']),
    pd_tuna_steak:      G('Tuna steak, seared', 184, 30, 0, 6, 50, 0, 0, null, ['protein', 'fish']),

    /* ---- eggs & dairy ---- */
    pd_egg_scrambled:   U('Eggs, scrambled', 'egg', 61, 91, 6.1, 1, 6.7, 88, 0, 0.5, { tags: ['protein', 'dairy'] }),
    pd_egg_fried:       U('Egg, fried', 'egg', 46, 90, 6.3, 0.4, 7, 95, 0, 0.2, { tags: ['protein', 'dairy'] }),
    pd_cheese_slice:    U('Cheese, American slice', 'slice', 21, 79, 4, 1.5, 6.5, 332, 0, 0.9, { tags: ['dairy'] }),
    pd_cream_cheese:    U('Cream cheese', 'tbsp', 15, 51, 0.9, 0.8, 5, 46, 0, 0.6, { tags: ['dairy'] }),
    pd_sour_cream:      U('Sour cream', 'tbsp', 12, 23, 0.3, 0.6, 2.3, 6, 0, 0.4, { tags: ['dairy'] }),
    pd_milk_2:          U('Milk, 2%', 'cup', 244, 122, 8, 12, 4.8, 115, 0, 12, { half: true, tags: ['dairy'] }),
    pd_oat_milk:        U('Oat milk, original', 'cup', 240, 120, 3, 16, 5, 100, 2, 7, { half: true, tags: ['dairy'] }),
    pd_almond_milk:     U('Almond milk, unsweetened', 'cup', 240, 39, 1.5, 1.5, 2.9, 176, 0.5, 0, { half: true, tags: ['dairy'] }),
    pd_butter_pat:      U('Butter', 'tsp', 5, 34, 0, 0, 3.8, 30, 0, 0, { tags: ['fat'] }),
    pd_string_cheese:   U('String cheese stick', 'stick', 28, 80, 6, 1, 6, 200, 0, 0, { tags: ['dairy', 'protein'] }),
    pd_yogurt_vanilla:  G('Greek yogurt, vanilla', 97, 9, 12, 1, 42, 0, 11, [{ l: 'cup (227 g)', m: 227 }], ['dairy', 'protein']),

    /* ---- grains, bread, pasta (cooked unless noted) ---- */
    pd_rice_white_c:    G('White rice, cooked', 130, 2.7, 28, 0.3, 1, 0.4, 0.1, [{ l: 'cup', m: 158 }], ['carb']),
    pd_rice_brown_c:    G('Brown rice, cooked', 123, 2.7, 26, 1, 4, 1.6, 0.4, [{ l: 'cup', m: 195 }], ['carb', 'wholegrain']),
    pd_quinoa:          G('Quinoa, cooked', 120, 4.4, 21, 1.9, 7, 2.8, 0.9, [{ l: 'cup', m: 185 }], ['carb', 'wholegrain']),
    pd_pasta_white:     G('Pasta, cooked', 158, 5.8, 31, 0.9, 1, 1.8, 0.6, [{ l: 'cup', m: 140 }], ['carb']),
    pd_pasta_wheat:     G('Whole-wheat pasta, cooked', 124, 5.3, 26, 0.5, 4, 3.9, 0.8, [{ l: 'cup', m: 140 }], ['carb', 'wholegrain']),
    pd_bread_white:     U('White bread', 'slice', 29, 77, 2.6, 14, 1, 142, 0.8, 1.6, { tags: ['carb'] }),
    pd_bagel:           U('Bagel, plain', 'bagel', 98, 257, 10, 50, 1.5, 450, 2.1, 5, { tags: ['carb'] }),
    pd_english_muffin:  U('English muffin', 'muffin', 57, 134, 4.4, 26, 1, 246, 1.5, 1.8, { tags: ['carb'] }),
    pd_tortilla_corn:   U('Corn tortilla', 'tortilla', 24, 52, 1.4, 11, 0.7, 11, 1.5, 0.2, { tags: ['carb', 'wholegrain'] }),
    pd_cereal:          G('Breakfast cereal, sweetened', 379, 6, 86, 2.5, 500, 4, 32, [{ l: 'cup (40 g)', m: 40 }], ['carb']),
    pd_pancake:         U('Pancake, 4 inch', 'pancake', 38, 86, 2.4, 11, 3.5, 167, 0.3, 2, { tags: ['carb'] }),
    pd_waffle:          U('Waffle, frozen, toasted', 'waffle', 35, 103, 2.4, 16, 3.2, 251, 0.8, 2, { tags: ['carb'] }),
    pd_biscuit:         U('Biscuit', 'biscuit', 60, 212, 4, 27, 10, 540, 0.9, 2, { tags: ['carb'] }),
    pd_croissant:       U('Croissant', 'croissant', 57, 231, 4.7, 26, 12, 424, 1.5, 6, { tags: ['carb'] }),

    /* ---- potatoes & sides ---- */
    pd_mashed_potato:   G('Mashed potatoes, with milk & butter', 113, 2, 17, 4.2, 317, 1.5, 1.5, [{ l: 'cup', m: 210 }], ['carb']),
    pd_hash_browns:     G('Hash browns', 265, 2.7, 29, 15, 380, 2.5, 0.4, [{ l: 'patty (64 g)', m: 64 }], ['carb']),
    pd_tater_tots:      G('Tater tots, baked', 215, 2.5, 30, 10, 490, 3, 0.5, [{ l: 'piece (11 g)', m: 11 }], ['carb']),
    pd_onion_rings:     G('Onion rings', 411, 5.4, 46, 23, 460, 1.7, 5, null, ['carb']),

    /* ---- vegetables ---- */
    pd_carrot:          G('Carrots, raw', 41, 0.9, 10, 0.2, 69, 2.8, 4.7, [{ l: 'medium (61 g)', m: 61 }, { l: 'cup chopped', m: 128 }], ['veg']),
    pd_cucumber:        G('Cucumber', 15, 0.7, 3.6, 0.1, 2, 0.5, 1.7, [{ l: 'cup sliced', m: 119 }], ['veg']),
    pd_tomato:          G('Tomato', 18, 0.9, 3.9, 0.2, 5, 1.2, 2.6, [{ l: 'medium (123 g)', m: 123 }], ['veg']),
    pd_bell_pepper:     G('Bell pepper', 31, 1, 6, 0.3, 4, 2.1, 4.2, [{ l: 'medium (119 g)', m: 119 }], ['veg']),
    pd_onion:           G('Onion', 40, 1.1, 9.3, 0.1, 4, 1.7, 4.2, [{ l: 'medium (110 g)', m: 110 }], ['veg']),
    pd_spinach:         G('Spinach, raw', 23, 2.9, 3.6, 0.4, 79, 2.2, 0.4, [{ l: 'cup', m: 30 }], ['veg']),
    pd_lettuce:         G('Romaine lettuce', 17, 1.2, 3.3, 0.3, 8, 2.1, 1.2, [{ l: 'cup shredded', m: 47 }], ['veg']),
    pd_cauliflower:     G('Cauliflower, steamed', 23, 1.8, 4.1, 0.5, 15, 2.3, 1.8, [{ l: 'cup', m: 124 }], ['veg']),
    pd_asparagus:       G('Asparagus, cooked', 22, 2.4, 4.1, 0.2, 14, 2, 1.3, [{ l: 'spear (12 g)', m: 12 }], ['veg']),
    pd_zucchini:        G('Zucchini, cooked', 17, 1.2, 3.1, 0.3, 5, 1, 2.3, [{ l: 'cup', m: 180 }], ['veg']),
    pd_mushrooms:       G('Mushrooms, cooked', 28, 2.2, 5.3, 0.5, 2, 2.2, 2, [{ l: 'cup', m: 156 }], ['veg']),
    pd_peas:            G('Green peas', 84, 5.4, 16, 0.2, 5, 5.5, 6, [{ l: 'cup', m: 160 }], ['veg']),
    pd_coleslaw:        G('Coleslaw', 152, 1.3, 13, 11, 220, 1.6, 10, [{ l: 'cup', m: 120 }], ['veg']),

    /* ---- fruit ---- */
    pd_orange:          U('Orange', 'orange', 131, 62, 1.2, 15, 0.2, 0, 3.1, 12, { tags: ['fruit'] }),
    pd_blueberries:     G('Blueberries', 57, 0.7, 14, 0.3, 1, 2.4, 10, [{ l: 'cup', m: 148 }], ['fruit']),
    pd_raspberries:     G('Raspberries', 52, 1.2, 12, 0.7, 1, 6.5, 4.4, [{ l: 'cup', m: 123 }], ['fruit']),
    pd_pineapple:       G('Pineapple', 50, 0.5, 13, 0.1, 1, 1.4, 10, [{ l: 'cup chunks', m: 165 }], ['fruit']),
    pd_watermelon:      G('Watermelon', 30, 0.6, 7.6, 0.2, 1, 0.4, 6.2, [{ l: 'cup diced', m: 152 }], ['fruit']),
    pd_mango:           G('Mango', 60, 0.8, 15, 0.4, 1, 1.6, 14, [{ l: 'cup', m: 165 }], ['fruit']),
    pd_peach:           U('Peach', 'peach', 150, 59, 1.4, 14, 0.4, 0, 2.3, 13, { tags: ['fruit'] }),
    pd_pear:            U('Pear', 'pear', 178, 101, 0.6, 27, 0.2, 2, 5.5, 17, { tags: ['fruit'] }),
    pd_clementine:      U('Clementine', 'clementine', 74, 35, 0.6, 9, 0.1, 1, 1.3, 7, { tags: ['fruit'] }),

    /* ---- beans, nuts, plant protein ---- */
    pd_chickpeas:       G('Chickpeas, canned', 139, 7.4, 23, 2.6, 240, 6.4, 4, [{ l: 'cup', m: 164 }], ['protein', 'fiber']),
    pd_lentils:         G('Lentils, cooked', 116, 9, 20, 0.4, 2, 7.9, 1.8, [{ l: 'cup', m: 198 }], ['protein', 'fiber']),
    pd_edamame:         G('Edamame, shelled', 121, 12, 9, 5, 6, 5, 2.2, [{ l: 'cup', m: 155 }], ['protein']),
    pd_tofu:            G('Tofu, firm', 144, 17, 3, 9, 14, 2.3, 0.6, [{ l: 'oz', m: 28 }], ['protein']),
    pd_cashews:         G('Cashews', 553, 18, 30, 44, 12, 3.3, 6, [{ l: 'oz', m: 28 }], ['fat']),
    pd_walnuts:         G('Walnuts', 654, 15, 14, 65, 2, 6.7, 2.6, [{ l: 'oz', m: 28 }], ['fat']),
    pd_pistachios:      G('Pistachios', 560, 20, 28, 45, 1, 10, 7.7, [{ l: 'oz', m: 28 }], ['fat']),
    pd_sunflower_seeds: G('Sunflower seeds', 584, 21, 20, 51, 9, 8.6, 2.6, [{ l: 'oz', m: 28 }], ['fat']),
    pd_hummus:          G('Hummus', 166, 7.9, 14, 9.6, 379, 6, 0.3, [{ l: 'tbsp', m: 15 }], ['protein']),

    /* ---- sauces, dressings, spreads ---- */
    pd_mayo:            U('Mayonnaise', 'tbsp', 14, 94, 0.1, 0.1, 10, 88, 0, 0.1, { tags: ['fat'] }),
    pd_mustard:         U('Mustard', 'tsp', 5, 3, 0.2, 0.3, 0.2, 57, 0.2, 0, { tags: ['sauce'] }),
    pd_soy_sauce:       U('Soy sauce', 'tbsp', 16, 9, 1.3, 0.8, 0.1, 879, 0.1, 0.1, { tags: ['sauce'] }),
    pd_sriracha:        U('Sriracha', 'tsp', 5, 5, 0.1, 1, 0, 80, 0.1, 1, { tags: ['sauce'] }),
    pd_honey:           U('Honey', 'tbsp', 21, 64, 0.1, 17, 0, 1, 0, 17, { tags: ['sauce'] }),
    pd_maple_syrup:     U('Maple syrup', 'tbsp', 20, 52, 0, 13, 0, 2, 0, 12, { tags: ['sauce'] }),
    pd_caesar_dressing: U('Caesar dressing', 'tbsp', 15, 78, 0.4, 0.5, 8.5, 158, 0, 0.4, { tags: ['fat', 'sauce'] }),
    pd_balsamic:        U('Balsamic vinaigrette', 'tbsp', 16, 45, 0, 2, 4, 110, 0, 1.8, { tags: ['fat', 'sauce'] }),
    pd_guacamole:       G('Guacamole', 155, 2, 9, 14, 330, 6.5, 0.7, [{ l: 'tbsp', m: 15 }], ['fat']),
    pd_gravy:           G('Gravy, brown', 54, 1.5, 5, 3, 500, 0.3, 0.6, [{ l: 'cup', m: 233 }], ['sauce']),

    /* ---- restaurant & takeaway staples ---- */
    pd_burger:          U('Cheeseburger, fast food', 'burger', 150, 395, 21, 34, 19, 820, 2, 7, { tags: ['meal'] }),
    pd_big_burger:      U('Double cheeseburger, fast food', 'burger', 219, 590, 34, 41, 31, 1160, 2.5, 8, { tags: ['meal'] }),
    pd_chicken_sand:    U('Fried chicken sandwich', 'sandwich', 200, 540, 26, 47, 27, 1180, 2.5, 7, { tags: ['meal'] }),
    pd_burrito:         U('Burrito, chicken', 'burrito', 380, 740, 38, 85, 26, 1480, 9, 4, { tags: ['meal'] }),
    pd_taco:            U('Taco, beef, hard shell', 'taco', 78, 170, 8, 13, 10, 310, 2, 1, { tags: ['meal'] }),
    pd_sushi_roll:      U('Sushi roll, 8 pieces', 'roll', 230, 350, 11, 62, 6, 700, 3, 9, { tags: ['meal'] }),
    pd_pad_thai:        G('Pad Thai, chicken', 153, 7.5, 19, 5.5, 420, 1.3, 6, [{ l: 'cup', m: 200 }], ['meal']),
    pd_fried_rice:      G('Fried rice, chicken', 163, 6.5, 21, 5.7, 450, 1, 1, [{ l: 'cup', m: 198 }], ['meal']),
    pd_pho:             G('Pho, beef', 54, 4, 6.5, 1.2, 320, 0.4, 0.7, [{ l: 'bowl (700 g)', m: 700 }], ['meal']),
    pd_pizza_pep:       U('Pepperoni pizza, slice', 'slice', 111, 313, 13, 36, 13, 760, 2.3, 4, { tags: ['meal'] }),
    pd_mac_n_cheese:    G('Macaroni & cheese, restaurant', 196, 7.5, 21, 9, 480, 1, 3, [{ l: 'cup', m: 198 }], ['meal']),
    pd_chili:           G('Chili with beans', 97, 7, 10, 3.5, 380, 3.2, 1.5, [{ l: 'cup', m: 253 }], ['meal']),
    pd_caesar_salad:    G('Caesar salad with chicken', 142, 11, 5, 9, 390, 1.4, 1.5, [{ l: 'bowl (300 g)', m: 300 }], ['meal']),
    pd_wrap_chicken:    U('Chicken wrap', 'wrap', 250, 510, 28, 49, 22, 1140, 3, 4, { tags: ['meal'] }),
    pd_quesadilla:      U('Cheese quesadilla', 'quesadilla', 170, 528, 21, 40, 31, 1120, 3, 3, { tags: ['meal'] }),

    /* ---- snacks & sweets ---- */
    pd_chips:           G('Potato chips', 536, 7, 53, 35, 525, 4.4, 0.3, [{ l: 'oz (28 g)', m: 28 }], ['snack']),
    pd_tortilla_chips:  G('Tortilla chips', 489, 7, 64, 23, 400, 4.8, 1.5, [{ l: 'oz (28 g)', m: 28 }], ['snack']),
    pd_pretzels:        G('Pretzels', 384, 10, 80, 3, 1240, 3, 2.5, [{ l: 'oz (28 g)', m: 28 }], ['snack']),
    pd_popcorn:         G('Popcorn, air-popped', 387, 13, 78, 4.5, 8, 15, 0.9, [{ l: 'cup (8 g)', m: 8 }], ['snack']),
    pd_granola_bar:     U('Granola bar', 'bar', 40, 180, 3, 29, 6, 110, 2, 12, { tags: ['snack'] }),
    pd_protein_bar:     U('Protein bar', 'bar', 60, 220, 20, 23, 7, 180, 6, 5, { tags: ['snack', 'protein'] }),
    pd_cookie:          U('Chocolate chip cookie', 'cookie', 30, 148, 1.6, 20, 7, 95, 0.8, 12, { tags: ['snack'] }),
    pd_brownie:         U('Brownie', 'brownie', 56, 227, 2.7, 36, 9, 150, 1.2, 25, { tags: ['snack'] }),
    pd_donut:           U('Glazed donut', 'donut', 60, 240, 3.5, 27, 14, 220, 0.7, 12, { tags: ['snack'] }),
    pd_ice_cream:       G('Ice cream, vanilla', 207, 3.5, 24, 11, 80, 0.7, 21, [{ l: 'cup', m: 132 }, { l: 'scoop (66 g)', m: 66 }], ['snack']),
    pd_choc_bar:        U('Milk chocolate bar', 'bar', 43, 235, 3.4, 26, 13, 35, 1.4, 23, { tags: ['snack'] }),
    pd_gummy:           G('Gummy candy', 325, 4.5, 77, 0.2, 55, 0, 48, [{ l: 'oz (28 g)', m: 28 }], ['snack']),
    pd_rice_cake:       U('Rice cake', 'cake', 9, 35, 0.7, 7.3, 0.3, 29, 0.4, 0.1, { tags: ['snack'] }),
    pd_crackers:        G('Crackers, saltine', 418, 9, 72, 10, 1100, 2.8, 1, [{ l: 'cracker (3 g)', m: 3 }], ['snack']),
    pd_jerky:           G('Beef jerky', 410, 33, 11, 26, 1780, 1.8, 9, [{ l: 'oz (28 g)', m: 28 }], ['snack', 'protein']),

    /* ---- drinks ---- */
    pd_coffee:          U('Coffee, black', 'cup', 237, 2, 0.3, 0, 0, 5, 0, 0, { half: true, caf: 95, tags: ['drink'] }),
    pd_latte:           U('Latte, whole milk, 16 oz', 'drink', 473, 250, 13, 19, 13, 170, 0, 18, { caf: 150, tags: ['drink'] }),
    pd_cappuccino:      U('Cappuccino, 12 oz', 'drink', 355, 120, 7, 10, 6, 90, 0, 9, { caf: 150, tags: ['drink'] }),
    pd_cold_brew:       U('Cold brew, black, 16 oz', 'drink', 473, 5, 0.5, 0, 0, 10, 0, 0, { caf: 205, tags: ['drink'] }),
    pd_tea:             U('Tea, unsweetened', 'cup', 237, 2, 0, 0.5, 0, 7, 0, 0, { half: true, caf: 47, tags: ['drink'] }),
    pd_soda:            U('Soda, regular, 12 oz', 'can', 355, 140, 0, 39, 0, 45, 0, 39, { tags: ['drink'] }),
    pd_diet_soda:       U('Diet soda, 12 oz', 'can', 355, 0, 0, 0, 0, 40, 0, 0, { caf: 46, tags: ['drink'] }),
    pd_orange_juice:    U('Orange juice', 'cup', 248, 112, 1.7, 26, 0.5, 2, 0.5, 21, { half: true, tags: ['drink'] }),
    pd_sports_drink:    U('Sports drink, 20 oz', 'bottle', 591, 140, 0, 36, 0, 270, 0, 34, { tags: ['drink'] }),
    pd_beer:            U('Beer, 12 oz', 'can', 355, 153, 1.6, 13, 0, 14, 0, 0, { alc: 14, tags: ['drink', 'alcohol'] }),
    pd_light_beer:      U('Light beer, 12 oz', 'can', 355, 103, 0.9, 5.8, 0, 14, 0, 0.3, { alc: 11, tags: ['drink', 'alcohol'] }),
    pd_wine_red:        U('Red wine, 5 oz', 'glass', 147, 125, 0.1, 3.8, 0, 6, 0, 0.9, { alc: 15.6, tags: ['drink', 'alcohol'] }),
    pd_wine_white:      U('White wine, 5 oz', 'glass', 147, 121, 0.1, 3.8, 0, 7, 0, 1.4, { alc: 15.5, tags: ['drink', 'alcohol'] }),
    pd_liquor:          U('Liquor, 1.5 oz shot', 'shot', 42, 97, 0, 0, 0, 0, 0, 0, { alc: 14, tags: ['drink', 'alcohol'] }),
    pd_margarita:       U('Margarita', 'drink', 200, 275, 0.1, 36, 0.2, 480, 0.2, 33, { alc: 18, tags: ['drink', 'alcohol'] }),
    pd_monster:         U('Monster Energy, 16 oz', 'can', 473, 210, 0, 54, 0, 370, 0, 54, { caf: 160, tags: ['drink'] }),
    pd_celsius:         U('Celsius energy drink, 12 oz', 'can', 355, 10, 0, 2, 0, 0, 0, 0, { caf: 200, tags: ['drink'] }),
    pd_water:           U('Water', 'cup', 237, 0, 0, 0, 0, 0, 0, 0, { half: true, tags: ['drink', 'water'] })
  };

  /* ---- the planner's own foods are searchable too ---- */
  function all() {
    const out = {};
    const base = (FIT.FOODS && FIT.FOODS.items) || {};
    for (const id of Object.keys(base)) out[id] = base[id];
    for (const id of Object.keys(DB)) out[id] = DB[id];
    return out;
  }

  /* simple ranked substring search, good enough for a few hundred rows */
  function search(q, extra, limit) {
    const items = all();
    if (extra) for (const id of Object.keys(extra)) items[id] = extra[id];
    const needle = String(q || '').trim().toLowerCase();
    if (!needle) return [];
    const words = needle.split(/\s+/).filter(Boolean);
    const hits = [];
    for (const id of Object.keys(items)) {
      const f = items[id];
      if (!f || !f.name) continue;
      const hay = (f.name + ' ' + (f.brand || '')).toLowerCase();
      if (!words.every(w => hay.indexOf(w) >= 0)) continue;
      let score = 0;
      if (hay.indexOf(needle) === 0) score -= 100;
      else if (hay.indexOf(needle) > 0) score -= 50;
      score += hay.length * 0.1;
      if (f.custom) score -= 30;
      hits.push({ id, food: f, score });
    }
    hits.sort((a, b) => a.score - b.score);
    return hits.slice(0, limit || 40);
  }

  return { DB, all, search };
})();
