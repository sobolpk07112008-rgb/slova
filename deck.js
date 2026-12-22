/* Стартовая база. Строка = одна карточка:
   слово | чтение | английский | русский | пример | чтение примера | перевод примера
   Строка с # начинает колоду. В английских примерах *звёздочки* отмечают изучаемое слово. */
(function (root) {
  const zh = `
# Первые слова
你好|nǐ hǎo|hello|привет, здравствуйте|你好，我叫安娜。|Nǐ hǎo, wǒ jiào Ānnà.|Здравствуйте, меня зовут Анна.
谢谢|xièxie|thank you|спасибо|谢谢你的帮助。|Xièxie nǐ de bāngzhù.|Спасибо за твою помощь.
再见|zàijiàn|goodbye|до свидания|老师，再见！|Lǎoshī, zàijiàn!|До свидания, учитель!
对不起|duìbuqǐ|sorry|извините, простите|对不起，我来晚了。|Duìbuqǐ, wǒ lái wǎn le.|Извините, я опоздал.
没关系|méi guānxi|it's all right|ничего страшного|没关系，我们可以等你。|Méi guānxi, wǒmen kěyǐ děng nǐ.|Ничего, мы можем тебя подождать.
请|qǐng|please; to invite|пожалуйста (просьба); приглашать|请坐，喝茶吗？|Qǐng zuò, hē chá ma?|Садитесь, пожалуйста. Чаю?
是|shì|to be|быть, являться|他是我的朋友。|Tā shì wǒ de péngyou.|Он мой друг.
不|bù|not|не, нет|我不知道他在哪里。|Wǒ bù zhīdào tā zài nǎlǐ.|Я не знаю, где он.
有|yǒu|to have; there is|иметь; есть, имеется|我有两个姐姐。|Wǒ yǒu liǎng gè jiějie.|У меня две старшие сестры.
没有|méiyǒu|not have; there is no|не иметь; нет|今天没有课。|Jīntiān méiyǒu kè.|Сегодня нет занятий.
在|zài|to be at; in|находиться; в, на|妈妈在家。|Māma zài jiā.|Мама дома.
很|hěn|very|очень|这个苹果很甜。|Zhège píngguǒ hěn tián.|Это яблоко очень сладкое.
什么|shénme|what|что, какой|你想吃什么？|Nǐ xiǎng chī shénme?|Что ты хочешь съесть?
谁|shéi|who|кто|那个人是谁？|Nàge rén shì shéi?|Кто тот человек?
哪里|nǎlǐ|where|где, куда|你住在哪里？|Nǐ zhù zài nǎlǐ?|Где ты живёшь?
怎么|zěnme|how|как, каким образом|这个字怎么写？|Zhège zì zěnme xiě?|Как пишется этот иероглиф?
为什么|wèishénme|why|почему, зачем|你为什么学中文？|Nǐ wèishénme xué Zhōngwén?|Почему ты учишь китайский?
多少|duōshao|how many, how much|сколько|这本书多少钱？|Zhè běn shū duōshao qián?|Сколько стоит эта книга?

# Люди
人|rén|person|человек|这里人很多。|Zhèlǐ rén hěn duō.|Здесь много людей.
朋友|péngyou|friend|друг|她是我最好的朋友。|Tā shì wǒ zuì hǎo de péngyou.|Она моя лучшая подруга.
老师|lǎoshī|teacher|учитель|我们的老师很年轻。|Wǒmen de lǎoshī hěn niánqīng.|Наш учитель очень молодой.
学生|xuésheng|student|ученик, студент|他是大学的学生。|Tā shì dàxué de xuésheng.|Он студент университета.
同学|tóngxué|classmate|одноклассник, однокурсник|我和同学一起做作业。|Wǒ hé tóngxué yìqǐ zuò zuòyè.|Я делаю домашнее задание вместе с одноклассником.
医生|yīshēng|doctor|врач|你应该去看医生。|Nǐ yīnggāi qù kàn yīshēng.|Тебе надо сходить к врачу.
爸爸|bàba|dad|папа|我爸爸每天开车上班。|Wǒ bàba měi tiān kāi chē shàngbān.|Мой папа каждый день ездит на работу на машине.
妈妈|māma|mum|мама|妈妈做的菜很好吃。|Māma zuò de cài hěn hǎochī.|Мама очень вкусно готовит.
孩子|háizi|child|ребёнок|孩子们在公园玩。|Háizimen zài gōngyuán wán.|Дети играют в парке.
哥哥|gēge|older brother|старший брат|我哥哥比我高。|Wǒ gēge bǐ wǒ gāo.|Мой старший брат выше меня.
妹妹|mèimei|younger sister|младшая сестра|妹妹喜欢唱歌。|Mèimei xǐhuan chàng gē.|Младшая сестра любит петь.
名字|míngzi|name|имя|你叫什么名字？|Nǐ jiào shénme míngzi?|Как тебя зовут?
家|jiā|home, family|дом, семья|我家有四口人。|Wǒ jiā yǒu sì kǒu rén.|В моей семье четыре человека.

# Время
今天|jīntiān|today|сегодня|今天天气很好。|Jīntiān tiānqì hěn hǎo.|Сегодня хорошая погода.
明天|míngtiān|tomorrow|завтра|我们明天见。|Wǒmen míngtiān jiàn.|Увидимся завтра.
昨天|zuótiān|yesterday|вчера|昨天我去了图书馆。|Zuótiān wǒ qù le túshūguǎn.|Вчера я ходил в библиотеку.
现在|xiànzài|now|сейчас|现在几点？|Xiànzài jǐ diǎn?|Который сейчас час?
早上|zǎoshang|morning|утро, утром|我早上六点起床。|Wǒ zǎoshang liù diǎn qǐchuáng.|Я встаю в шесть утра.
晚上|wǎnshang|evening|вечер, вечером|晚上我们看电影吧。|Wǎnshang wǒmen kàn diànyǐng ba.|Давай вечером посмотрим фильм.
时间|shíjiān|time|время|我没有时间。|Wǒ méiyǒu shíjiān.|У меня нет времени.
时候|shíhou|moment, when|момент, время (когда)|你什么时候回家？|Nǐ shénme shíhou huí jiā?|Когда ты вернёшься домой?
星期|xīngqī|week|неделя|一个星期有七天。|Yī gè xīngqī yǒu qī tiān.|В неделе семь дней.
年|nián|year|год|我学了一年中文。|Wǒ xué le yī nián Zhōngwén.|Я проучил китайский один год.
月|yuè|month|месяц|下个月我去中国。|Xià gè yuè wǒ qù Zhōngguó.|В следующем месяце я еду в Китай.
分钟|fēnzhōng|minute|минута|请等五分钟。|Qǐng děng wǔ fēnzhōng.|Подождите пять минут, пожалуйста.
已经|yǐjīng|already|уже|他已经走了。|Tā yǐjīng zǒu le.|Он уже ушёл.
以后|yǐhòu|after, later|после, потом|下课以后我们去吃饭。|Xià kè yǐhòu wǒmen qù chī fàn.|После занятий мы пойдём поесть.

# Еда
吃|chī|to eat|есть, кушать|我不吃肉。|Wǒ bù chī ròu.|Я не ем мясо.
喝|hē|to drink|пить|你想喝咖啡吗？|Nǐ xiǎng hē kāfēi ma?|Хочешь выпить кофе?
水|shuǐ|water|вода|请给我一杯水。|Qǐng gěi wǒ yī bēi shuǐ.|Дайте мне, пожалуйста, стакан воды.
茶|chá|tea|чай|中国人喜欢喝茶。|Zhōngguórén xǐhuan hē chá.|Китайцы любят пить чай.
米饭|mǐfàn|cooked rice|рис (варёный)|我要一碗米饭。|Wǒ yào yī wǎn mǐfàn.|Мне одну чашку риса.
面条|miàntiáo|noodles|лапша|这家店的面条很有名。|Zhè jiā diàn de miàntiáo hěn yǒumíng.|Лапша в этом заведении очень известна.
菜|cài|dish; vegetables|блюдо; овощи|你会做中国菜吗？|Nǐ huì zuò Zhōngguó cài ma?|Ты умеешь готовить китайские блюда?
水果|shuǐguǒ|fruit|фрукты|多吃水果对身体好。|Duō chī shuǐguǒ duì shēntǐ hǎo.|Есть больше фруктов полезно для здоровья.
苹果|píngguǒ|apple|яблоко|苹果多少钱一斤？|Píngguǒ duōshao qián yī jīn?|Почём полкило яблок?
牛奶|niúnǎi|milk|молоко|孩子每天喝牛奶。|Háizi měi tiān hē niúnǎi.|Ребёнок каждый день пьёт молоко.
鸡蛋|jīdàn|egg|куриное яйцо|我早上吃两个鸡蛋。|Wǒ zǎoshang chī liǎng gè jīdàn.|Утром я ем два яйца.
饭馆|fànguǎn|restaurant|ресторан, закусочная|学校旁边有一家饭馆。|Xuéxiào pángbiān yǒu yī jiā fànguǎn.|Рядом со школой есть закусочная.
好吃|hǎochī|tasty|вкусный|饺子真好吃！|Jiǎozi zhēn hǎochī!|Пельмени правда вкусные!
饿|è|hungry|голодный|我饿了，有吃的吗？|Wǒ è le, yǒu chī de ma?|Я проголодался, есть что-нибудь поесть?
辣|là|spicy|острый|这个菜太辣了。|Zhège cài tài là le.|Это блюдо слишком острое.

# В дороге
去|qù|to go|идти, ехать (туда)|你去哪里？|Nǐ qù nǎlǐ?|Куда ты идёшь?
来|lái|to come|приходить, приезжать|他明天来北京。|Tā míngtiān lái Běijīng.|Он завтра приезжает в Пекин.
走|zǒu|to walk; to leave|идти пешком; уходить|我们走吧，太晚了。|Wǒmen zǒu ba, tài wǎn le.|Пойдём, уже слишком поздно.
坐|zuò|to sit; to go by|сидеть; ехать на (транспорте)|我坐地铁去学校。|Wǒ zuò dìtiě qù xuéxiào.|Я езжу в школу на метро.
火车|huǒchē|train|поезд|火车几点开？|Huǒchē jǐ diǎn kāi?|Во сколько отправляется поезд?
飞机|fēijī|plane|самолёт|飞机已经起飞了。|Fēijī yǐjīng qǐfēi le.|Самолёт уже взлетел.
地铁|dìtiě|metro|метро|地铁站在前面。|Dìtiě zhàn zài qiánmiàn.|Станция метро впереди.
出租车|chūzūchē|taxi|такси|我们坐出租车吧。|Wǒmen zuò chūzūchē ba.|Давай поедем на такси.
机场|jīchǎng|airport|аэропорт|去机场要一个小时。|Qù jīchǎng yào yī gè xiǎoshí.|До аэропорта ехать час.
票|piào|ticket|билет|我想买两张票。|Wǒ xiǎng mǎi liǎng zhāng piào.|Я хочу купить два билета.
路|lù|road|дорога|这条路很长。|Zhè tiáo lù hěn cháng.|Эта дорога очень длинная.
左边|zuǒbian|left side|слева, левая сторона|银行在左边。|Yínháng zài zuǒbian.|Банк слева.
右边|yòubian|right side|справа, правая сторона|请往右边走。|Qǐng wǎng yòubian zǒu.|Идите, пожалуйста, направо.
远|yuǎn|far|далёкий, далеко|酒店离这里远吗？|Jiǔdiàn lí zhèlǐ yuǎn ma?|Отель далеко отсюда?
近|jìn|near|близкий, близко|超市离我家很近。|Chāoshì lí wǒ jiā hěn jìn.|Супермаркет совсем близко от моего дома.
护照|hùzhào|passport|загранпаспорт|请给我看您的护照。|Qǐng gěi wǒ kàn nín de hùzhào.|Покажите, пожалуйста, ваш паспорт.
酒店|jiǔdiàn|hotel|отель|这家酒店很干净。|Zhè jiā jiǔdiàn hěn gānjìng.|В этом отеле очень чисто.
行李|xíngli|luggage|багаж|我的行李不见了。|Wǒ de xíngli bù jiàn le.|Мой багаж пропал.

# Глаголы
看|kàn|to look, to read|смотреть, читать|我喜欢看书。|Wǒ xǐhuan kàn shū.|Я люблю читать.
听|tīng|to listen|слушать|他在听音乐。|Tā zài tīng yīnyuè.|Он слушает музыку.
说|shuō|to speak, to say|говорить|请说慢一点。|Qǐng shuō màn yīdiǎn.|Говорите, пожалуйста, помедленнее.
读|dú|to read aloud|читать (вслух)|请读这个句子。|Qǐng dú zhège jùzi.|Прочитайте, пожалуйста, это предложение.
写|xiě|to write|писать|她在写信。|Tā zài xiě xìn.|Она пишет письмо.
学习|xuéxí|to study|учиться, изучать|我每天学习汉语。|Wǒ měi tiān xuéxí Hànyǔ.|Я каждый день занимаюсь китайским.
工作|gōngzuò|work; to work|работа; работать|你在哪里工作？|Nǐ zài nǎlǐ gōngzuò?|Где ты работаешь?
喜欢|xǐhuan|to like|нравиться, любить|你喜欢什么颜色？|Nǐ xǐhuan shénme yánsè?|Какой цвет тебе нравится?
爱|ài|to love|любить|我爱我的家。|Wǒ ài wǒ de jiā.|Я люблю свою семью.
想|xiǎng|to want; to think; to miss|хотеть; думать; скучать|我想睡觉。|Wǒ xiǎng shuìjiào.|Я хочу спать.
要|yào|to want; to need|хотеть, нужно|我要一杯绿茶。|Wǒ yào yī bēi lǜchá.|Мне чашку зелёного чая.
会|huì|can (learned skill)|уметь|我会说一点中文。|Wǒ huì shuō yīdiǎn Zhōngwén.|Я немного говорю по-китайски.
能|néng|can, be able|мочь, быть в состоянии|你能帮我吗？|Nǐ néng bāng wǒ ma?|Ты можешь мне помочь?
可以|kěyǐ|may, can|можно, разрешается|这里可以拍照吗？|Zhèlǐ kěyǐ pāi zhào ma?|Здесь можно фотографировать?
知道|zhīdào|to know|знать|你知道他的电话吗？|Nǐ zhīdào tā de diànhuà ma?|Ты знаешь его телефон?
认识|rènshi|to know (a person)|быть знакомым, узнать|很高兴认识你。|Hěn gāoxìng rènshi nǐ.|Очень рад познакомиться.
觉得|juéde|to feel, to think|считать, чувствовать|我觉得这个电影很有意思。|Wǒ juéde zhège diànyǐng hěn yǒu yìsi.|По-моему, этот фильм очень интересный.
买|mǎi|to buy|покупать|我去超市买东西。|Wǒ qù chāoshì mǎi dōngxi.|Я иду в супермаркет за покупками.
卖|mài|to sell|продавать|这里卖水果。|Zhèlǐ mài shuǐguǒ.|Здесь продают фрукты.
给|gěi|to give|давать; для, кому-то|我给你打电话。|Wǒ gěi nǐ dǎ diànhuà.|Я тебе позвоню.
找|zhǎo|to look for|искать|你在找什么？|Nǐ zài zhǎo shénme?|Что ты ищешь?
问|wèn|to ask|спрашивать|我可以问你一个问题吗？|Wǒ kěyǐ wèn nǐ yī gè wèntí ma?|Можно задать тебе вопрос?
睡觉|shuìjiào|to sleep|спать|他十一点睡觉。|Tā shíyī diǎn shuìjiào.|Он ложится спать в одиннадцать.
帮助|bāngzhù|to help; help|помогать; помощь|我们应该帮助别人。|Wǒmen yīnggāi bāngzhù biérén.|Мы должны помогать другим.
开始|kāishǐ|to begin|начинать|电影八点开始。|Diànyǐng bā diǎn kāishǐ.|Фильм начинается в восемь.
等|děng|to wait|ждать|我在门口等你。|Wǒ zài ménkǒu děng nǐ.|Я жду тебя у входа.
忘记|wàngjì|to forget|забывать|别忘记带雨伞。|Bié wàngjì dài yǔsǎn.|Не забудь взять зонт.
懂|dǒng|to understand|понимать|我听不懂。|Wǒ tīng bù dǒng.|Я не понимаю на слух.

# Какой он
大|dà|big|большой|他的房间很大。|Tā de fángjiān hěn dà.|У него большая комната.
小|xiǎo|small|маленький|这双鞋太小了。|Zhè shuāng xié tài xiǎo le.|Эта пара обуви слишком мала.
多|duō|many, much|много|他有很多书。|Tā yǒu hěn duō shū.|У него много книг.
少|shǎo|few, little|мало|今天来的人很少。|Jīntiān lái de rén hěn shǎo.|Сегодня пришло мало людей.
好|hǎo|good|хороший, хорошо|这是一个好主意。|Zhè shì yī gè hǎo zhǔyi.|Это хорошая идея.
新|xīn|new|новый|我买了新手机。|Wǒ mǎi le xīn shǒujī.|Я купил новый телефон.
贵|guì|expensive|дорогой|这件衣服太贵了。|Zhè jiàn yīfu tài guì le.|Эта одежда слишком дорогая.
便宜|piányi|cheap|дешёвый|能便宜一点吗？|Néng piányi yīdiǎn ma?|Можно немного подешевле?
热|rè|hot|жаркий, горячий|夏天很热。|Xiàtiān hěn rè.|Летом очень жарко.
冷|lěng|cold|холодный|外面很冷，多穿点。|Wàimiàn hěn lěng, duō chuān diǎn.|На улице холодно, оденься теплее.
漂亮|piàoliang|beautiful|красивый|你的裙子真漂亮。|Nǐ de qúnzi zhēn piàoliang.|У тебя очень красивая юбка.
高兴|gāoxìng|happy, glad|радостный|他今天很高兴。|Tā jīntiān hěn gāoxìng.|Он сегодня очень радостный.
累|lèi|tired|усталый|工作一天，我很累。|Gōngzuò yī tiān, wǒ hěn lèi.|Я проработал весь день и очень устал.
忙|máng|busy|занятой|你最近忙吗？|Nǐ zuìjìn máng ma?|Ты в последнее время занят?
快|kuài|fast|быстрый, быстро|他跑得很快。|Tā pǎo de hěn kuài.|Он быстро бегает.
慢|màn|slow|медленный, медленно|车开得很慢。|Chē kāi de hěn màn.|Машина едет очень медленно.
难|nán|difficult|трудный|汉字不难。|Hànzì bù nán.|Иероглифы — это не трудно.
重要|zhòngyào|important|важный|这件事很重要。|Zhè jiàn shì hěn zhòngyào.|Это дело очень важное.

# Вокруг нас
书|shū|book|книга|桌子上有一本书。|Zhuōzi shàng yǒu yī běn shū.|На столе лежит книга.
钱|qián|money|деньги|我没带钱。|Wǒ méi dài qián.|Я не взял с собой денег.
手机|shǒujī|mobile phone|мобильный телефон|我的手机没电了。|Wǒ de shǒujī méi diàn le.|У меня сел телефон.
电脑|diànnǎo|computer|компьютер|他买了一台电脑。|Tā mǎi le yī tái diànnǎo.|Он купил компьютер.
衣服|yīfu|clothes|одежда|我要洗衣服。|Wǒ yào xǐ yīfu.|Мне нужно постирать одежду.
房间|fángjiān|room|комната|你的房间在三楼。|Nǐ de fángjiān zài sān lóu.|Ваша комната на третьем этаже.
商店|shāngdiàn|shop|магазин|商店九点开门。|Shāngdiàn jiǔ diǎn kāi mén.|Магазин открывается в девять.
学校|xuéxiào|school|школа|学校离我家不远。|Xuéxiào lí wǒ jiā bù yuǎn.|Школа недалеко от моего дома.
医院|yīyuàn|hospital|больница|他在医院工作。|Tā zài yīyuàn gōngzuò.|Он работает в больнице.
天气|tiānqì|weather|погода|明天天气怎么样？|Míngtiān tiānqì zěnmeyàng?|Какая завтра погода?
下雨|xià yǔ|to rain|идёт дождь|外面在下雨。|Wàimiàn zài xià yǔ.|На улице идёт дождь.
中国|Zhōngguó|China|Китай|我想去中国旅游。|Wǒ xiǎng qù Zhōngguó lǚyóu.|Я хочу съездить в Китай.
汉语|Hànyǔ|Chinese language|китайский язык|汉语很有意思。|Hànyǔ hěn yǒu yìsi.|Китайский язык очень интересный.
问题|wèntí|question, problem|вопрос, проблема|没问题，我来做。|Méi wèntí, wǒ lái zuò.|Без проблем, я сделаю.
猫|māo|cat|кошка|猫在椅子下面。|Māo zài yǐzi xiàmiàn.|Кошка под стулом.
狗|gǒu|dog|собака|那只狗很聪明。|Nà zhī gǒu hěn cōngming.|Та собака очень умная.
`;

  const en = `
# Phrasal verbs
give up|/ɡɪv ʌp/|to stop trying or doing something|сдаваться, бросать|She *gave up* smoking last year.||Она бросила курить в прошлом году.
find out|/faɪnd aʊt/|to discover information|узнать, выяснить|I want to *find out* what happened.||Я хочу выяснить, что случилось.
look for|/lʊk fɔː/|to try to find|искать|I'm *looking for* my keys.||Я ищу свои ключи.
look after|/lʊk ˈɑːftə/|to take care of|присматривать, заботиться|Who will *look after* the dog?||Кто присмотрит за собакой?
put off|/pʊt ɒf/|to delay|откладывать|Don't *put off* the call until Friday.||Не откладывай звонок до пятницы.
turn down|/tɜːn daʊn/|to refuse; to lower the volume|отклонить; сделать тише|He *turned down* the job offer.||Он отклонил предложение о работе.
get along|/ɡet əˈlɒŋ/|to have a good relationship|ладить|I *get along* with my neighbours.||Я лажу с соседями.
run out of|/rʌn aʊt əv/|to have none left|израсходовать, остаться без|We've *run out of* milk.||У нас кончилось молоко.
set up|/set ʌp/|to arrange or start|настроить, основать|They *set up* a small company.||Они основали небольшую компанию.
figure out|/ˈfɪɡər aʊt/|to understand by thinking|разобраться, понять|I can't *figure out* how it works.||Не могу разобраться, как это работает.
bring up|/brɪŋ ʌp/|to raise a child; to mention|воспитывать; поднимать (тему)|She was *brought up* by her grandparents.||Её воспитали бабушка и дедушка.
come across|/kʌm əˈkrɒs/|to find by chance|наткнуться|I *came across* an old photo.||Я наткнулся на старую фотографию.

# Everyday
although|/ɔːlˈðəʊ/|despite the fact that|хотя|*Although* it was late, we kept talking.||Хотя было поздно, мы продолжали разговаривать.
instead|/ɪnˈsted/|in place of something|вместо (этого)|Let's take the bus *instead* of walking.||Давай поедем на автобусе вместо того, чтобы идти пешком.
however|/haʊˈevə/|but, despite this|однако|The hotel is small. *However*, it's comfortable.||Отель маленький. Однако в нём удобно.
probably|/ˈprɒbəbli/|very likely|вероятно|It will *probably* rain tonight.||Сегодня вечером, вероятно, будет дождь.
recently|/ˈriːsəntli/|not long ago|недавно, в последнее время|Have you seen any good films *recently*?||Ты смотрел в последнее время что-нибудь хорошее?
actually|/ˈæktʃuəli/|in fact|на самом деле|It looks hard, but it's *actually* easy.||Кажется сложным, но на самом деле это легко.
enough|/ɪˈnʌf/|as much as needed|достаточно|We don't have *enough* chairs.||У нас не хватает стульев.
appointment|/əˈpɔɪntmənt/|an arranged meeting|запись (на приём), встреча|I have a dentist *appointment* at ten.||У меня запись к стоматологу на десять.
neighbour|/ˈneɪbə/|a person living next door|сосед|Our *neighbour* plays the piano.||Наш сосед играет на пианино.
receipt|/rɪˈsiːt/|paper proof of payment|чек, квитанция|Keep the *receipt* in case you return it.||Сохрани чек на случай возврата.
borrow|/ˈbɒrəʊ/|to take and give back later|брать взаймы, одалживать у|Can I *borrow* your pen?||Можно взять твою ручку?
lend|/lend/|to give for a time|давать взаймы, одалживать кому-то|Could you *lend* me some money?||Не мог бы ты одолжить мне немного денег?
improve|/ɪmˈpruːv/|to make or become better|улучшать(ся)|I want to *improve* my English.||Я хочу улучшить свой английский.
avoid|/əˈvɔɪd/|to stay away from|избегать|We left early to *avoid* the traffic.||Мы выехали рано, чтобы избежать пробок.

# Travel
journey|/ˈdʒɜːni/|a trip from one place to another|поездка, путь|The *journey* takes three hours.||Дорога занимает три часа.
luggage|/ˈlʌɡɪdʒ/|bags for travelling|багаж|You can leave your *luggage* here.||Вы можете оставить багаж здесь.
delay|/dɪˈleɪ/|a period of waiting; to make late|задержка; задерживать|There is a two-hour *delay*.||Задержка — два часа.
departure|/dɪˈpɑːtʃə/|the act of leaving|отправление, вылет|Please arrive two hours before *departure*.||Пожалуйста, приезжайте за два часа до вылета.
boarding pass|/ˈbɔːdɪŋ pɑːs/|a card to get on a plane|посадочный талон|Show your *boarding pass* at the gate.||Покажите посадочный талон у выхода на посадку.
customs|/ˈkʌstəmz/|the place where bags are checked at a border|таможня|It took an hour to get through *customs*.||Прохождение таможни заняло час.
accommodation|/əˌkɒməˈdeɪʃn/|a place to stay|жильё|The price includes *accommodation* and meals.||В цену входят проживание и питание.
abroad|/əˈbrɔːd/|in or to a foreign country|за границей, за границу|She has never been *abroad*.||Она никогда не была за границей.
crowded|/ˈkraʊdɪd/|full of people|переполненный|The metro is *crowded* in the morning.||Утром метро переполнено.
explore|/ɪkˈsplɔː/|to travel around to learn about a place|исследовать|We *explored* the old town on foot.||Мы исследовали старый город пешком.

# Work
deadline|/ˈdedlaɪn/|the latest time to finish|крайний срок|The *deadline* is next Monday.||Крайний срок — следующий понедельник.
experience|/ɪkˈspɪəriəns/|knowledge from doing|опыт|She has five years of *experience*.||У неё пять лет опыта.
colleague|/ˈkɒliːɡ/|a person you work with|коллега|My *colleague* will send you the file.||Мой коллега пришлёт вам файл.
salary|/ˈsæləri/|regular pay for work|зарплата|The *salary* is paid monthly.||Зарплата выплачивается ежемесячно.
achieve|/əˈtʃiːv/|to succeed in reaching a goal|достигать|You can *achieve* a lot in a year.||За год можно многого достичь.
schedule|/ˈʃedjuːl/|a plan with times|расписание, график|We are ahead of *schedule*.||Мы опережаем график.
responsible|/rɪˈspɒnsəbl/|having a duty|ответственный|Who is *responsible* for this project?||Кто отвечает за этот проект?
suggest|/səˈdʒest/|to offer an idea|предлагать|I *suggest* starting earlier.||Я предлагаю начать раньше.
require|/rɪˈkwaɪə/|to need|требовать|This job *requires* patience.||Эта работа требует терпения.
decision|/dɪˈsɪʒn/|a choice you make|решение|It was a difficult *decision*.||Это было трудное решение.

# Feelings and qualities
exhausted|/ɪɡˈzɔːstɪd/|extremely tired|измученный, без сил|I was *exhausted* after the hike.||После похода я был без сил.
curious|/ˈkjʊəriəs/|wanting to know|любопытный|Children are naturally *curious*.||Дети от природы любопытны.
reliable|/rɪˈlaɪəbl/|that can be trusted|надёжный|This car is old but *reliable*.||Эта машина старая, но надёжная.
embarrassed|/ɪmˈbærəst/|feeling shy or ashamed|смущённый|He was *embarrassed* by his mistake.||Ему было неловко из-за своей ошибки.
proud|/praʊd/|pleased about an achievement|гордый|Your parents must be *proud* of you.||Твои родители, должно быть, гордятся тобой.
stubborn|/ˈstʌbən/|not willing to change your mind|упрямый|He is too *stubborn* to ask for help.||Он слишком упрям, чтобы просить о помощи.
grateful|/ˈɡreɪtfl/|feeling thankful|благодарный|I'm *grateful* for your advice.||Я благодарен за ваш совет.
confident|/ˈkɒnfɪdənt/|sure of yourself|уверенный|She feels *confident* before the exam.||Она чувствует себя уверенно перед экзаменом.
`;

  function parse(text, lang) {
    const out = [];
    let deck = '';
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      if (line.startsWith('# ')) { deck = line.slice(2).trim(); continue; }
      const [word, reading, enT, ru, ex, exReading, exRu] = line.split('|');
      out.push({ lang, word, reading, en: enT, ru, ex, exReading, exRu, deck });
    }
    return out;
  }

  const deck = parse(zh, 'zh').concat(parse(en, 'en'));
  if (typeof module !== 'undefined' && module.exports) module.exports = deck;
  else root.STARTER_DECK = deck;
})(typeof self !== 'undefined' ? self : this);
