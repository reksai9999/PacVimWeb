// Internationalization module - supports en/zh/ko

const LANG = {
    en: 'English',
    zh: '\u4E2D\u6587',
    ko: '\uD55C\uAD6D\uC5B4'
};

const LANGS = ['en', 'zh', 'ko'];

const TRANSLATIONS = {
// ========== START SCREEN ==========
'title': {
    en: 'PacVim',
    zh: 'PacVim',
    ko: 'PacVim'
},
'subtitle': {
    en: 'Learn Vim. Collect Words. Avoid Ghosts.',
    zh: '\u5B66\u4E60 Vim\u3002\u6536\u96C6\u6587\u5B57\u3002\u8EB2\u907F\u5E7D\u7075\u3002',
    ko: 'Vim \uBC30\uC6B0\uAE30. \uAE00\uC790 \uC218\uC9D1. \uC720\uB839 \uD53C\uD558\uAE30.'
},
'menu.startGame': {
    en: 'Start Game',
    zh: '\u5F00\u59CB\u6E38\u620F',
    ko: '\uAC8C\uC784 \uC2DC\uC791'
},
'menu.levelSelect': {
    en: 'Level Select',
    zh: '\u9009\u62E9\u5173\u5361',
    ko: '\uB808\uBCA8 \uC120\uD0DD'
},
'menu.howToPlay': {
    en: 'How to Play',
    zh: '\u6E38\u620F\u8BF4\u660E',
    ko: '\uC6B4\uC601 \uBC29\uBC95'
},
'menu.difficulty': {
    en: 'Difficulty',
    zh: '\u96BE\u5EA6',
    ko: '\uB09C\uC774\uB3C4'
},
'menu.normal': {
    en: 'Normal',
    zh: '\u666E\u901A',
    ko: '\uBCF4\uD1B5'
},
'menu.hard': {
    en: 'Hard',
    zh: '\u56F0\u96BE',
    ko: '\uC5B4\uB824\uC6CC'
},
'menu.lang': {
    en: 'Language',
    zh: '\u8BED\u8A00',
    ko: '\uC5B8\uC5B4'
},
'menu.retry': {
    en: 'Try Again',
    zh: '\u518D\u8BD5\u4E00\u6B21',
    ko: '\uB2E4\uC2DC \uC2DC\uB3C4'
},
'menu.mainMenu': {
    en: 'Main Menu',
    zh: '\u4E3B\u83DC\u5355',
    ko: '\uBA54\uC778 \uBA54\uB274'
},
'hint.navigate': {
    en: 'h/j/k/l to navigate \u00B7 Enter to select',
    zh: 'h/j/k/l \u79FB\u52A8 \u00B7 Enter \u786E\u8BA4',
    ko: 'h/j/k/l \uC774\uB3D9 \u00B7 Enter \uC120\uD0DD'
},
'hint.goBack': {
    en: 'Press Esc to go back',
    zh: '\u6309 Esc \u8FD4\u56DE',
    ko: 'Esc\uB85C \uB3CC\uC544\uAC00\uAE30'
},
'hint.levelSelect': {
    en: 'h/j/k/l to navigate \u00B7 Enter to select \u00B7 Esc to go back',
    zh: 'h/j/k/l \u79FB\u52A8 \u00B7 Enter \u9009\u62E9 \u00B7 Esc \u8FD4\u56DE',
    ko: 'h/j/k/l \uC774\uB3D9 \u00B7 Enter \uC120\uD0DD \u00B7 Esc \uB3CC\uC544\uAC00\uAE30'
},
'hint.pressEnter': {
    en: 'Press Enter to continue',
    zh: '\u6309 Enter \u7EE7\u7EED',
    ko: 'Enter \uB204\uB97C \uC2DC \uACC4\uC18D'
},

// ========== HUD ==========
'hud.level': {
    en: 'Lv',
    zh: '\u5173',
    ko: 'Lv'
},
'hud.time': {
    en: 'Time',
    zh: '\u65F6\u95F4',
    ko: '\uC2DC\uAC04'
},

// ========== GAME HINTS ==========
'hint.basic': {
    en: 'Move',
    zh: '\u79FB\u52A8',
    ko: '\uC774\uB3D9'
},
'hint.line': {
    en: 'Line',
    zh: '\u884C\u5185',
    ko: '\uC904'
},
'hint.word': {
    en: 'Word',
    zh: '\u5355\u8BCD',
    ko: '\uB2E8\uC5B4'
},
'hint.find': {
    en: 'Find',
    zh: '\u67E5\u627E',
    ko: '\uAC80\uC0C9'
},
'hint.file': {
    en: 'File',
    zh: '\u6587\u4EF6',
    ko: '\uD30C\uC77C'
},

// ========== LEVEL COMPLETE ==========
'levelComplete': {
    en: 'LEVEL COMPLETE!',
    zh: '\u5173\u5361\u901A\u5173\uFF01',
    ko: '\uC2A4\uD14C\uC774\uC9C0 \uD074\uB9AC\uC5B4!'
},
'stats.time': {
    en: 'Time',
    zh: '\u7528\u65F6',
    ko: '\uC2DC\uAC04'
},
'stats.score': {
    en: 'Score',
    zh: '\u5F97\u5206',
    ko: '\uC810\uC218'
},
'stats.bonus': {
    en: 'Time Bonus',
    zh: '\u65F6\u95F4\u5956\u52B1',
    ko: '\uC2DC\uAC04 \uBCF4\uB108\uC2A4'
},
'stats.lives': {
    en: 'Lives',
    zh: '\u751F\u547D',
    ko: '\uC0DD\uBA85'
},
'stats.extraLife': {
    en: '+1 Life!',
    zh: '+1 \u751F\u547D\uFF01',
    ko: '+1 \uC0DD\uBA85!'
},

// ========== GAME OVER ==========
'gameOver': {
    en: 'GAME OVER',
    zh: '\u6E38\u620F\u7ED3\u675F',
    ko: '\uAC8C\uC784 \uC624\uBC84'
},
'youDied': {
    en: 'YOU DIED',
    zh: '\u4F60\u6B7B\u4E86',
    ko: '\uC8FD\uC5C8\uC2B5\uB2C8\uB2E4'
},
'stats.finalScore': {
    en: 'Final Score',
    zh: '\u6700\u7EC8\u5F97\u5206',
    ko: '\uCD5C\uC885 \uC810\uC218'
},
'stats.reachedLevel': {
    en: 'Reached Level',
    zh: '\u5230\u8FBE\u5173\u5361',
    ko: '\uB3C4\uB2EC \uB808\uBCA8'
},

// ========== LEVEL SELECT ==========
'selectLevel': {
    en: 'SELECT LEVEL',
    zh: '\u9009\u62E9\u5173\u5361',
    ko: '\uB808\uBCA8 \uC120\uD0DD'
},

// ========== HELP SCREEN ==========
'help.title': {
    en: 'GAME GUIDE',
    zh: '\u6E38\u620F\u6307\u5357',
    ko: '\uAC8C\uC784 \uAC00\uC774\uB4DC'
},
'help.sec.basicMove': {
    en: 'Basic Movement',
    zh: '\u57FA\u672C\u79FB\u52A8',
    ko: '\uAE30\uBCF8 \uC774\uB3D9'
},
'help.sec.wordMove': {
    en: 'Word Navigation',
    zh: '\u5355\u8BCD\u8DF3\u8F6C',
    ko: '\uB2E8\uC5B4 \uC774\uB3D9'
},
'help.sec.lineMove': {
    en: 'Line Navigation',
    zh: '\u884C\u5185\u8DF3\u8F6C',
    ko: '\uC904 \uC774\uB3D9'
},
'help.sec.fileMove': {
    en: 'File Navigation',
    zh: '\u6587\u4EF6\u8DF3\u8F6C',
    ko: '\uD30C\uC77C \uC774\uB3D9'
},
'help.sec.charFind': {
    en: 'Character Search',
    zh: '\u5B57\u7B26\u67E5\u627E',
    ko: '\uBB38\uC790 \uAC80\uC0C9'
},
'help.sec.repeat': {
    en: 'Count Prefix',
    zh: '\u6570\u5B57\u524D\u7F00',
    ko: '\uC22B\uC790 \uC811\uB450\uC5B4'
},
'help.sec.rules': {
    en: 'Game Rules',
    zh: '\u6E38\u620F\u89C4\u5219',
    ko: '\uAC8C\uC784 \uB8F0'
},
'help.sec.tips': {
    en: 'Tips & Strategies',
    zh: '\u6280\u5DE7\u4E0E\u7B56\u7565',
    ko: '\uD328 \uBC0F \uC804\uB799'
},

// Help details
'help.h': {
    en: 'Move left one cell',
    zh: '\u5DE6\u79FB\u4E00\u683C',
    ko: '\uC67C\uCABD\uC73C\uB85C \uD55C \uCE78 \uC774\uB3D9'
},
'help.j': {
    en: 'Move down one cell',
    zh: '\u4E0B\u79FB\u4E00\u683C',
    ko: '\uC544\uB798\uB85C \uD55C \uCE78 \uC774\uB3D9'
},
'help.k': {
    en: 'Move up one cell',
    zh: '\u4E0A\u79FB\u4E00\u683C',
    ko: '\uC704\uB85C \uD55C \uCE78 \uC774\uB3D9'
},
'help.l': {
    en: 'Move right one cell',
    zh: '\u53F3\u79FB\u4E00\u683C',
    ko: '\uC624\uB978\uCABD\uC73C\uB85C \uD55C \uCE78 \uC774\uB3D9'
},
'help.w': {
    en: 'Jump to the beginning of the next word (letters, digits, _)',
    zh: '\u8DF3\u5230\u4E0B\u4E00\u4E2A\u5355\u8BCD\u7684\u5F00\u5934\uFF08\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u4E0B\u5212\u7EBF\uFF09',
    ko: '\uB2E4\uC74C \uB2E8\uC5B4 \uC2DC\uC791\uC73C\uB85C \uC774\uB3D9 (\uBB38\uC790, \uC22B\uC790, _)'
},
'help.W': {
    en: 'Jump to the beginning of the next WORD (non-space)',
    zh: '\u8DF3\u5230\u4E0B\u4E00\u4E2A WORD \u7684\u5F00\u5934\uFF08\u975E\u7A7A\u767D\u5B57\u7B26\uFF09',
    ko: '\uB2E4\uC74C WORD \uC2DC\uC791\uC73C\uB85C \uC774\uB3D9 (\uACF5\uBC31 \uC81C\uC678)'
},
'help.b': {
    en: 'Jump backward to the previous word beginning',
    zh: '\u8DF3\u56DE\u4E0A\u4E00\u4E2A\u5355\u8BCD\u7684\u5F00\u5934',
    ko: '\uC774\uC804 \uB2E8\uC5B4 \uC2DC\uC791\uC73C\uB85C \uB4A4\uB85C \uC774\uB3D9'
},
'help.B': {
    en: 'Jump backward to the previous WORD beginning',
    zh: '\u8DF3\u56DE\u4E0A\u4E00\u4E2A WORD \u7684\u5F00\u5934',
    ko: '\uC774\uC804 WORD \uC2DC\uC791\uC73C\uB85C \uB4A4\uB85C \uC774\uB3D9'
},
'help.e': {
    en: 'Jump to the end of the current/next word',
    zh: '\u8DF3\u5230\u5F53\u524D/\u4E0B\u4E00\u4E2A\u5355\u8BCD\u7684\u672B\u5C3E',
    ko: '\uD604\uC7AC/\uB2E4\uC74C \uB2E8\uC5B4 \uB05D\uC73C\uB85C \uC774\uB3D9'
},
'help.E': {
    en: 'Jump to the end of the current/next WORD',
    zh: '\u8DF3\u5230\u5F53\u524D/\u4E0B\u4E00\u4E2A WORD \u7684\u672B\u5C3E',
    ko: '\uD604\uC7AC/\uB2E4\uC74C WORD \uB05D\uC73C\uB85C \uC774\uB3D9'
},
'help.zero': {
    en: 'Jump to the first column of the line (leftmost)',
    zh: '\u8DF3\u5230\u884C\u9996\uFF08\u6700\u5DE6\u4FA7\uFF09',
    ko: '\uC904 \uCC98\uC74C\uC73C\uB85C \uC774\uB3D9 (\uAC00\uC778 \uC67C\uCABD)'
},
'help.dollar': {
    en: 'Jump to the last column of the line (rightmost)',
    zh: '\u8DF3\u5230\u884C\u5C3E\uFF08\u6700\u53F3\u4FA7\uFF09',
    ko: '\uC904 \uB05D\uC73C\uB85C \uC774\uB3D9 (\uAC00\uC778 \uC624\uB978\uCABD)'
},
'help.caret': {
    en: 'Jump to the first non-space character on the line',
    zh: '\u8DF3\u5230\u884C\u5185\u7B2C\u4E00\u4E2A\u975E\u7A7A\u767D\u5B57\u7B26',
    ko: '\uC904\uC758 \uCC98\uC74C \uBE44\uACF5\uBC31 \uBB38\uC790\uB85C \uC774\uB3D9'
},
'help.gg': {
    en: 'Jump to the first line of the map',
    zh: '\u8DF3\u5230\u5730\u56FE\u7B2C\u4E00\u884C',
    ko: '\uB9F5 \uCC98\uC74C \uC904\uB85C \uC774\uB3D9'
},
'help.G': {
    en: 'Jump to the last line of the map',
    zh: '\u8DF3\u5230\u5730\u56FE\u6700\u540E\u4E00\u884C',
    ko: '\uB9F5 \uB9C8\uC9C0\uB9C9 \uC904\uB85C \uC774\uB3D9'
},
'help.numG': {
    en: 'Jump to line N (e.g. 5G goes to line 5)',
    zh: '\u8DF3\u5230\u7B2C N \u884C\uFF08\u4F8B\u5982 5G \u8DF3\u5230\u7B2C 5 \u884C\uFF09',
    ko: 'N\uBC88\uC9F8 \uC904\uB85C \uC774\uB3D9 (\uC608: 5G\uB294 5\uBC88\uC9F8 \uC904)'
},
'help.numGg': {
    en: 'Same as NG \u2014 jump to line N (e.g. 5gg = 5G)',
    zh: '\u4E0E NG \u76F8\u540C \u2014 \u8DF3\u5230\u7B2C N \u884C\uFF08\u4F8B\u5982 5gg = 5G\uFF09',
    ko: 'NG\uC640 \uB3D9\uC77C \u2014 N\uBC88\uC9F8 \uC904\uB85C \uC774\uB3D9 (\uC608: 5gg = 5G)'
},
'help.f': {
    en: 'Find char forward, cursor lands on it',
    zh: '\u5411\u53F3\u67E5\u627E\u5B57\u7B26\uFF0C\u5149\u6807\u505C\u5728\u5B57\u7B26\u4E0A',
    ko: '\uC624\uB978\uCABD \uBB38\uC790 \uAC80\uC0C9, \uCEE4\uC11C \uC704\uCE58 \uC774\uB3D9'
},
'help.F': {
    en: 'Find char backward, cursor lands on it',
    zh: '\u5411\u5DE6\u67E5\u627E\u5B57\u7B26\uFF0C\u5149\u6807\u505C\u5728\u5B57\u7B26\u4E0A',
    ko: '\uC67C\uCABD \uBB38\uC790 \uAC80\uC0C9, \uCEE4\uC11C \uC704\uCE58 \uC774\uB3D9'
},
'help.t': {
    en: 'Find char forward, cursor stops BEFORE it',
    zh: '\u5411\u53F3\u67E5\u627E\u5B57\u7B26\uFF0C\u5149\u6807\u505C\u5728\u5B57\u7B26\u524D\u4E00\u683C',
    ko: '\uC624\uB978\uCABD \uBB38\uC790 \uAC80\uC0C9, \uCEE4\uC11C \uD55C \uCE78 \uC55E \uC704\uCE58'
},
'help.T': {
    en: 'Find char backward, cursor stops AFTER it',
    zh: '\u5411\u5DE6\u67E5\u627E\u5B57\u7B26\uFF0C\u5149\u6807\u505C\u5728\u5B57\u7B26\u540E\u4E00\u683C',
    ko: '\uC67C\uCABD \uBB38\uC790 \uAC80\uC0C9, \uCEE4\uC11C \uD55C \uCE78 \uB4A4 \uC704\uCE58'
},
'help.semicolon': {
    en: 'Repeat last f/F/t/T search',
    zh: '\u91CD\u590D\u4E0A\u6B21 f/F/t/T \u67E5\u627E',
    ko: '\uB9C8\uC9C0\uB9C9 f/F/t/T \uAC80\uC0C9 \uBC18\uBCF5'
},
'help.comma': {
    en: 'Reverse last f/F/t/T search (f\u2194F, t\u2194T)',
    zh: '\u53CD\u8F6C\u4E0A\u6B21\u67E5\u627E\uFF08f\u2194F\u3001t\u2194T\uFF09',
    ko: '\uC774\uC804 \uAC80\uC0C9 \uBC18\uB300 (f\u2194F, t\u2194T)'
},
'help.3w': {
    en: 'Move forward 3 words',
    zh: '\u5411\u524D\u8DF3 3 \u4E2A\u5355\u8BCD',
    ko: '\uC559\uC73C\uB85C 3\uAC1C \uB2E8\uC5B4 \uC774\uB3D9'
},
'help.2j': {
    en: 'Move down 2 lines',
    zh: '\u5411\u4E0B\u79FB 2 \u884C',
    ko: '\uC544\uB798\uB85C 2\uCE78 \uC774\uB3D9'
},
'help.wordVsWORD': {
    en: 'word = letters+digits+_ \u00A0|\u00A0 WORD = anything non-space',
    zh: 'word = \u5B57\u6BCD+\u6570\u5B57+\u4E0B\u5212\u7EBF \u00A0|\u00A0 WORD = \u6240\u6709\u975E\u7A7A\u767D\u5B57\u7B26',
    ko: 'word = \uBB38\uC790+\uC22B\uC790+_ \u00A0|\u00A0 WORD = \uACF5\uBC31 \uC544\uB2CC \uBAA8\uB4E0 \uAC83'
},
'help.legend.wall': {
    en: 'Wall - blocks movement',
    zh: '\u5899\u58C1 - \u65E0\u6CD5\u901A\u8FC7',
    ko: '\uBCBD - \uC774\uB3D9 \uBD88\uAC00'
},
'help.legend.tilde': {
    en: '~ Danger - instant death!',
    zh: '~ \u5371\u9669 - \u78B0\u5230\u7ACB\u5373\u6B7B\u4EA1\uFF01',
    ko: '~ \uC704\uD5D8 - \uC9C1\uC811 \uC0AC\uBA74!'
},
'help.legend.text': {
    en: 'Text - collect them all to win!',
    zh: '\u6587\u5B57 - \u6536\u96C6\u5168\u90E8\u5373\u53EF\u901A\u5173\uFF01',
    ko: '\uAE00\uC790 - \uBAA8\uB450 \uC218\uC9D1\uD558\uBA74 \uD074\uB9AC\uC5B4!'
},
'help.legend.ghost': {
    en: 'Ghost - avoid or lose a life!',
    zh: '\u5E7D\u7075 - \u78B0\u5230\u4F1A\u5931\u53BB\u4E00\u6761\u547D\uFF01',
    ko: '\uC720\uB839 - \uBD88\uC774 \uC9C1\uC811 \uC0AC\uBA74 \uC0DD\uBA85 \uC190\uC2E4!'
},

// Rules
'help.rule1': {
    en: 'Move over all text on the map to turn them green.',
    zh: '\u8D70\u8FC7\u5730\u56FE\u4E0A\u6240\u6709\u6587\u5B57\uFF0C\u5C06\u5B83\u4EEC\u53D8\u6210\u7EFF\u8272\u3002',
    ko: '\uC9C0\uB3C4 \uC704\uC758 \uBAA8\uB4E0 \uAE00\uC790\uB97C \uC9C0\uB098\uAC00\uC11C \uCD08\uB85D\uC0C9\uC73C\uB85C \uB9CC\uB4E4\uC138\uC694.'
},
'help.rule2': {
    en: 'Collect ALL text to complete the level.',
    zh: '\u6536\u96C6\u5168\u90E8\u6587\u5B57\u5373\u53EF\u901A\u5173\u3002',
    ko: '\uBAA8\uB4E0 \uD14D\uC2A4\uD2B8\uB97C \uC218\uC9D1\uD558\uBA74 \uC2A4\uD14C\uC774\uC9C0 \uD074\uB9AC\uC5B4.'
},
'help.rule3': {
    en: 'Avoid ghosts (red) - touching them costs a life.',
    zh: '\u8EB2\u907F\u5E7D\u7075\uFF08\u7EA2\u8272\uFF09\u2014\u2014\u78B0\u5230\u4F1A\u5931\u53BB\u4E00\u6761\u547D\u3002',
    ko: '\uC720\uB839(\uBD84\uD64D\uC0C9)\uC744 \uD53C\uD558\uC138\uC694 - \uB9CC\uB098\uBA74 \uC0DD\uBA85\uC774 \uC904\uC5B4\uB4DC\uB2C8\uB2E4.'
},
'help.rule4': {
    en: 'Avoid ~ tiles - stepping on them is instant death!',
    zh: '\u907F\u5F00 ~ \u683C\u5B50\u2014\u2014\u8E29\u4E0A\u7ACB\u5373\u6B7B\u4EA1\uFF01',
    ko: '~ \uD0C0\uC77C\uC744 \uD53C\uD558\uC138\uC694 - \uBC1B\uC73C\uBA74 \uC990\uC2AC \uC0AC\uBA35!'
},
'help.rule5': {
    en: 'You start with 3 lives. Earn extra lives at levels 0, 3, 6, 9.',
    zh: '\u5F00\u59CB\u67093\u6761\u547D\u3002\u5728\u7B2C 0\u30013\u30016\u30019 \u5173\u989D\u5916\u83B7\u5F971\u6761\u547D\u3002',
    ko: '\uC2DC\uC791 \uC0DD\uBA85 3\uAC1C. 0, 3, 6, 9\uB808\uBCA8 \uD074\uB9AC\uC5B4 \uC2DC \uC0DD\uBA35 1\uAC1C \uD68C\uBD88.'
},
'help.rule6': {
    en: 'Faster completion = higher time bonus!',
    zh: '\u5B8C\u6210\u8D8A\u5FEB\uFF0C\u65F6\u95F4\u5956\u52B1\u8D8A\u9AD8\uFF01',
    ko: '\uBE60\uB978 \uD074\uB9AC\uC5B4 = \uB192\uC740 \uC2DC\uAC04 \uBCF4\uB108\uC2A4!'
},
'help.rule7': {
    en: 'Press Esc during game to return to main menu.',
    zh: '\u6E38\u620F\u4E2D\u6309 Esc \u8FD4\u56DE\u4E3B\u83DC\u5355\u3002',
    ko: '\uAC8C\uC784 \uC911 Esc\uB85C \uBA54\uC778 \uBA54\uB274\uB85C \uB3CC\uC544\uAC00\uAE30.'
},

// Tips
'help.tip1': {
    en: 'Use w/b/e to move quickly between words instead of h/l one by one.',
    zh: '\u5584\u7528 w/b/e \u5728\u5355\u8BCD\u95F4\u5FEB\u901F\u8DF3\u8F6C\uFF0C\u800C\u4E0D\u662F\u9010\u683C\u7528 h/l\u3002',
    ko: 'h/l\uB85C \uD55C \uCE78\uC529 \uC774\uB3D9\uD558\uB294 \uB300\uC2DC w/b/e\uB85C \uB2E8\uC5B4 \uAC04 \uBE60\uB978 \uC774\uB3D9.'
},
'help.tip2': {
    en: 'Use $ to jump to line end and 0 to jump to line start for fast line traversal.',
    zh: '\u7528 $ \u8DF3\u5230\u884C\u5C3E\u30010 \u8DF3\u5230\u884C\u9996\uFF0C\u5FEB\u901F\u6A2A\u7A7F\u6574\u884C\u3002',
    ko: '$\uB85C \uC904 \uB05D, 0\uC73C\uB85C \uC904 \uC2DC\uC791\uC73C\uB85C \uBE60\uB978 \uC904 \uC774\uB3D9.'
},
'help.tip3': {
    en: 'Combine count + command: 5w moves 5 words, 3j moves 3 lines down.',
    zh: '\u7EC4\u5408\u6570\u5B57+\u547D\u4EE4\uFF1A5w \u5411\u524D5\u4E2A\u5355\u8BCD\uFF0C3j \u5411\u4E0B3\u884C\u3002',
    ko: '\uC22B\uC790+\uBA85\uB839 \uC870\uD569: 5w\uB294 5\uAC1C \uB2E8\uC5B4, 3j\uB294 3\uCE78 \uC544\uB7AC\uB85C.'
},
'help.tip4': {
    en: 'Ghosts always chase you - plan your path to collect text efficiently.',
    zh: '\u5E7D\u7075\u4F1A\u4E00\u76F4\u8FFD\u8E2A\u4F60\u2014\u2014\u89C4\u5212\u8DEF\u7EBF\u9AD8\u6548\u6536\u96C6\u6587\u5B57\u3002',
    ko: '\uC720\uB839\uC740 \uD56D\uC0C1 \uB530\uB77C\uC628\uB2E4 - \uD6A8\uC728\uC801\uC778 \uACBD\uB85C \uACC4\uD68D.'
},
'help.tip5': {
    en: 'Study the map before moving - know where ~ tiles are!',
    zh: '\u79FB\u52A8\u524D\u5148\u89C2\u5BDF\u5730\u56FE\u2014\u2014\u8BB0\u4F4F ~ \u7684\u4F4D\u7F6E\uFF01',
    ko: '\uC774\uB3D9 \uC804 \uC9C0\uB3C4 \uD655\uC778 - ~ \uD0C0\uC77C \uC704\uCE58\uB97C \uAE30\uC5B5\uD558\uC138\uC694!'
},
'help.tip6': {
    en: 'Word vs WORD: w treats punctuation as separator, W treats only spaces as separator.',
    zh: 'word \u4E0E WORD\uFF1Aw \u628A\u6807\u70B9\u4F5C\u4E3A\u5206\u9694\u7B26\uFF0CW \u53EA\u628A\u7A7A\u683C\u4F5C\u4E3A\u5206\u9694\u7B26\u3002',
    ko: 'word vs WORD: w\uB294 \uBB38\uC790 \uAD6C\uBCC4\uC790\uB97C, W\uB294 \uACF5\uBC31\uB9CC \uAD6C\uBCC4\uC790\uB85C \uC0AC\uC6A9.'
},
'help.tip7': {
    en: 'Use gg/G to quickly teleport across the entire map.',
    zh: '\u7528 gg/G \u5728\u6574\u5F20\u5730\u56FE\u4E0A\u5FEB\u901F\u4F20\u9001\u3002',
    ko: 'gg/G\uB85C \uC9C0\uB3C4 \uC804\uCCB4\uB97C \uBE60\uB974\uAC8C \uC774\uB3D9.'
},
'help.tip8': {
    en: 'After clearing a cycle (10 levels), ghosts get faster. Stay sharp!',
    zh: '\u6BCF\u901A\u8FC7\u4E00\u8F6E\uFF0810\u5173\uFF09\uFF0C\u5E7D\u7075\u4F1A\u52A0\u901F\u3002\u4FDD\u6301\u8B66\u89C9\uFF01',
    ko: '\uD55C \uC0AC\uC774\uD074(10\uB808\uBCA8) \uD074\uB9AC\uC5B4 \uC2DC \uC720\uB839\uC774 \uBE60\uB77C\uC9D0. \uC8FC\uC758\uD558\uC138\uC694!'
},
};

class I18n {
    constructor() {
        this.lang = 'zh';
        this.onChangeCallbacks = [];
    }

    init() {
        const saved = localStorage.getItem('pacvim-lang');
        if (saved && LANGS.includes(saved)) {
            this.lang = saved;
        }
    }

    setLang(lang) {
        if (!LANGS.includes(lang)) return;
        this.lang = lang;
        localStorage.setItem('pacvim-lang', lang);
        this.onChangeCallbacks.forEach(cb => cb(lang));
    }

    nextLang() {
        const idx = LANGS.indexOf(this.lang);
        this.setLang(LANGS[(idx + 1) % LANGS.length]);
    }

    t(key) {
        const entry = TRANSLATIONS[key];
        if (!entry) return key;
        return entry[this.lang] || entry['en'] || key;
    }

    currentLangName() {
        return LANG[this.lang] || this.lang;
    }

    onChange(cb) {
        this.onChangeCallbacks.push(cb);
    }
}

const i18n = new I18n();
