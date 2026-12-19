'use strict';
let language='fr';
// Translate the original text nodes, keeping the ice board and arrow directions intact.
const phrases=`
Bienvenue !|Welcome!|¡Te damos la bienvenida!|أهلاً بك!
Sauvegarde tes étoiles et retrouve tes animaux sur un autre téléphone.|Keep your stars and animals on another phone.|Conserva tus estrellas y tus animales en otro teléfono.|احفظ نجومك واسترجع حيواناتك على هاتف آخر.
Créer un compte|Create account|Crear cuenta|إنشاء حساب
Se connecter|Sign in|Iniciar sesión|تسجيل الدخول
Jouer en invité|Play as guest|Jugar como invitado|اللعب كضيف
En invité, la partie reste sur cet appareil.|Guest progress stays on this device.|El progreso de invitado se guarda en este dispositivo.|تُحفظ لعبة الضيف على هذا الجهاز.
Pseudo|Nickname|Apodo|الاسم المستعار
Mot de passe · 10 caractères min.|Password · 10+ characters|Contraseña · 10 o más|كلمة المرور · 10 أحرف على الأقل
Mot de passe oublié|Forgot password|Olvidé la contraseña|نسيت كلمة المرور
Mot de passe|Password|Contraseña|كلمة المرور
E-mail|Email|Correo|البريد الإلكتروني
Confirmer|Confirm|Confirmar|تأكيد
Créer|Create|Crear|إنشاء
Envoyer|Send|Enviar|إرسال
J’ai reçu le lien de confirmation|I have the confirmation link|Tengo el enlace de confirmación|لدي رابط التأكيد
Test · E-mails réservés à l’équipe Supabase.|Test · Email for Supabase team members only.|Prueba · Correos solo para el equipo de Supabase.|اختبار · البريد لأعضاء فريق Supabase فقط.
Seul ton pseudo sera visible avec tes scores.|Only your nickname is shown with your scores.|Solo se muestra tu apodo junto a tus puntos.|فقط اسمك المستعار يظهر مع نتائجك.
Copie le lien de confirmation du message et colle-le ici.|Copy the confirmation link from the email and paste it here.|Copia el enlace del correo y pégalo aquí.|انسخ رابط التأكيد من الرسالة والصقه هنا.
Lien reçu par e-mail|Link from email|Enlace del correo|رابط الرسالة
Pseudo invalide.|Invalid nickname.|Apodo no válido.|اسم غير صالح.
10 caractères minimum.|Use at least 10 characters.|Usa al menos 10 caracteres.|10 أحرف على الأقل.
Connexion indisponible.|Connection unavailable.|Conexión no disponible.|الاتصال غير متاح.
E-mail ou mot de passe incorrect.|Incorrect email or password.|Correo o contraseña incorrectos.|البريد أو كلمة المرور غير صحيحة.
Confirme ton e-mail.|Confirm your email.|Confirma tu correo.|أكّد بريدك الإلكتروني.
Ce pseudo est déjà pris.|Nickname taken.|Este apodo ya está en uso.|الاسم مستخدم.
Envoi indisponible. En test, seules les adresses autorisées par Supabase peuvent recevoir un e-mail.|Test mail is restricted to addresses approved by Supabase.|En pruebas, solo se envía correo a direcciones autorizadas por Supabase.|رسائل الاختبار متاحة للعناوين المصرح بها من Supabase فقط.
Connexion impossible. Vérifie tes informations et le réseau.|Check your details and connection.|Revisa tus datos y tu conexión.|تحقق من بياناتك واتصالك.
Autre sauvegarde détectée.|Another save was found.|Hay otra partida guardada.|تم العثور على حفظ آخر.
Synchronisation en attente.|Sync pending.|Sincronización pendiente.|المزامنة معلّقة.
Sauvegarde synchronisée.|Progress synced.|Progreso sincronizado.|تمت المزامنة.
Synchronisation indisponible. Tes scores restent sur cet appareil.|Offline. Your scores remain on this device.|Sin conexión. Tus puntos se guardan en este dispositivo.|المزامنة غير متاحة. نتائجك محفوظة على هذا الجهاز.
Synchroniser|Sync|Sincronizar|مزامنة
Se déconnecter|Sign out|Cerrar sesión|تسجيل الخروج
Tu retrouveras ta partie d’invité.|Your guest game will be restored.|Volverás a tu partida de invitado.|ستعود إلى لعبة الضيف.
Synchronise tes scores avant de te déconnecter.|Sync before signing out.|Sincroniza antes de salir.|زامن النتائج قبل الخروج.
Glisse les glaçons pour couvrir tous les animaux. Un bloc s’arrête au bord, devant un rocher ou un autre bloc.|Slide the ice to hide all animals. Rocks, edges and blocks stop the ice.|Desliza el hielo sobre todos. Las rocas, los bordes y otros bloques lo frenan.|حرّك الجليد لإخفاء الحيوانات. توقفه الصخور والحواف والمكعبات.
Une défaite ou un abandon après un coup coûte une vie.|Losing or leaving after moving costs a life.|Perder o salir tras mover cuesta una vida.|تخسر حياة عند الخسارة أو الانسحاب بعد التحرك.
sans aide. Un bonus limite le score à deux étoiles. Un indice montre jusqu’à deux coups et limite le score à une étoile.|without help. A bonus limits you to two stars. Hints show up to two moves and limit you to one star.|sin ayuda. Un extra limita el resultado a dos estrellas. Las pistas muestran dos movimientos y limitan a una estrella.|دون مساعدة. المكافأة تحدد النتيجة بنجمتين والتلميح يكشف حركتين ويمنح نجمة واحدة فقط.
Sur la glace|On the ice|En el hielo|على الجليد
Défi réussi|Challenge complete|Reto superado|اكتمل التحدي
fleur au refuge|flower in your haven|flor en el refugio|زهرة في الملجأ
utilisé|used|usado|مستخدم
Étoiles|Stars|Estrellas|نجوم
étoiles|stars|estrellas|نجوم
coffre rare|rare chest|cofre raro|صندوق نادر
Récompense|Reward|Premio|مكافأة
pour ouvrir ce passage.|to open this path.|para abrir este camino.|لفتح الطريق.
Sixième vie|Sixth life|Sexta vida|الحياة السادسة
Vies pleines|Full lives|Vidas completas|حياة كاملة
Sommet|Summit|Cima|القمة
Tu as|You have|Tienes|لديك
vies|lives|vidas|حيوات
Conserver les meilleures étoiles de chaque niveau et reprendre le stock du compte ?|Keep the best stars per level and use the account inventory?|¿Conservar las mejores estrellas por nivel y usar el inventario de la cuenta?|هل تريد الاحتفاظ بأفضل نجوم كل مستوى واستخدام مخزون الحساب؟
Réunir les scores|Merge scores|Unir resultados|دمج النتائج
Paramètres|Settings|Ajustes|الإعدادات
Effets sonores|Sound effects|Efectos de sonido|المؤثرات الصوتية
Musique|Music|Música|الموسيقى
Vibrations|Vibration|Vibración|الاهتزاز
Langue|Language|Idioma|اللغة
Styles|Styles|Estilos|المظاهر
Costumes|Outfits|Disfraces|الأزياء
Comment jouer|How to play|Cómo jugar|طريقة اللعب
Mon compte|My account|Mi cuenta|حسابي
Restaurer mes achats|Restore purchases|Restaurar compras|استعادة المشتريات
Confidentialité|Privacy|Privacidad|الخصوصية
Assistance|Support|Ayuda|الدعم
Glisse chaque glaçon sur un animal. Les rochers, les bords et les autres glaçons le freinent.|Slide the ice over animals. Rocks, edges and other blocks stop it.|Desliza el hielo sobre los animales. Las rocas, los bordes y otros bloques lo frenan.|حرّك الجليد فوق الحيوانات. توقفه الصخور والحواف والمكعبات الأخرى.
Cache-les tous avant le dernier coup. Une défaite ou un abandon après un coup coûte une vie.|Hide them all within the move limit. Losing or leaving after moving costs a life.|Escóndelos a tiempo. Perder o salir tras mover cuesta una vida.|أخفِ الجميع ضمن عدد الحركات. تخسر حياة إذا خسرت أو انسحبت بعد التحرك.
Un indice montre deux mouvements au maximum. Gagne des indices en terminant de nouveaux niveaux.|A hint shows up to two moves. Beat new levels for more.|Una pista muestra hasta dos movimientos. Gana más al superar nuevos niveles.|التلميح يكشف حركتين كحد أقصى. أنهِ مستويات جديدة لكسب المزيد.
Résous le niveau en un minimum de coups sans aide.|Win in the fewest moves without help.|Gana en el mínimo de movimientos sin ayuda.|فز بأقل عدد من الحركات دون مساعدة.
Pour les obstacles, touche le point d’interrogation dans le niveau.|Tap the question mark for obstacle rules.|Toca la interrogación para ver las reglas de los obstáculos.|اضغط علامة الاستفهام لمعرفة قواعد العوائق.
En invité, la partie reste sur ton appareil. Avec un compte, seuls le pseudo, le titre et les scores apparaissent au classement.|Guest progress is local. Only nicknames, titles and scores are ranked.|El progreso de invitado es local. Solo se publican apodos, títulos y resultados.|تقدم الضيف محلي. لا تظهر إلا الألقاب والأسماء المستعارة والنتائج في الترتيب.
La publicité de test fonctionne hors ligne. Aucun suivi publicitaire.|Test ads work offline without tracking.|El anuncio de prueba funciona sin conexión ni rastreo.|الإعلان التجريبي يعمل دون اتصال أو تتبع.
Signale un problème sur GitHub en précisant le niveau et ton modèle de téléphone. Ne publie aucune donnée privée.|Report issues on GitHub with your level and phone model. Never share private data.|Indica el nivel y tu modelo de teléfono en GitHub. No publiques datos privados.|بلّغ عن المشكلة في GitHub مع المستوى وطراز هاتفك دون معلومات خاصة.
Mes achats|Purchases|Mis compras|مشترياتي
Premium de test restauré.|Test Premium restored.|Premium de prueba restaurado.|تمت استعادة النسخة التجريبية.
Aucun achat de test à restaurer.|No test purchases to restore.|No hay compras de prueba.|لا مشتريات تجريبية لاستعادتها.
Les lots consommables ne sont pas restaurés.|Consumable packs cannot be restored.|Los lotes consumibles no se restauran.|لا تُستعاد الحزم المستهلكة.
Classement mondial|Global ranking|Clasificación mundial|الترتيب العالمي
Classement indisponible.|Leaderboard unavailable.|Clasificación no disponible.|الترتيب غير متاح.
Classement|Leaderboard|Clasificación|الترتيب
Mondial|Global|Mundial|العالم
Semaine|Weekly|Semanal|الأسبوع
Top 100 · Niveaux puis étoiles|Top 100 · Levels, then stars|Top 100 · Niveles y estrellas|أفضل 100 · المستويات ثم النجوم
Étoiles gagnées depuis lundi · UTC|Stars since Monday · UTC|Estrellas desde el lunes · UTC|النجوم من يوم الاثنين · UTC
Connecte-toi pour rejoindre le classement mondial.|Sign in to join the global leaderboard.|Inicia sesión para entrar en la clasificación mundial.|سجّل الدخول للانضمام إلى الترتيب العالمي.
Invité|Guest|Invitado|ضيف
Gardien des glaces|Ice guardian|Guardián del hielo|حارس الجليد
Sauveteur|Rescuer|Rescatista|المنقذ
Explorateur|Explorer|Explorador|مستكشف
Légende|Legend|Leyenda|أسطورة
Mon refuge|My haven|Mi refugio|ملجئي
Refuge|Haven|Refugio|الملجأ
Jour et nuit|Day and night|Día y noche|ليل ونهار
Crépuscule|Dusk|Atardecer|الغسق
Premier ami|First friend|Primer amigo|أول صديق
Jardin fleuri|Flower garden|Jardín|حديقة الزهور
Cabane|Cottage|Cabaña|كوخ
Étang|Pond|Estanque|بركة
Moulin|Mill|Molino|طاحونة
Cascade|Waterfall|Cascada|شلال
Village|Village|Pueblo|قرية
Royaume|Kingdom|Reino|مملكة
Décor|Theme|Tema|المظهر
Faire éclore|Hatch|Abrir|فقس
Œuf|Egg|Huevo|بيضة
amis|friends|amigos|أصدقاء
ami|friend|amigo|صديق
Défi du jour|Daily challenge|Reto diario|تحدي اليوم
Défi|Quest|Reto|تحدي
Gagne trois étoiles en|Earn three stars in|Gana tres estrellas en|اكسب ثلاث نجوم في
sans indice ni coup supplémentaire.|without hints or extra moves.|sin pistas ni movimientos extra.|دون تلميحات أو حركات إضافية.
Une fleur exclusive pour ton refuge|An exclusive flower for your haven|Una flor exclusiva para tu refugio|زهرة خاصة لملجئك
Voir ma fleur|See my flower|Ver mi flor|شاهد زهرتي
Boutique|Shop|Tienda|المتجر
Mondes|Worlds|Mundos|العوالم
Mon niveau|My level|Mi nivel|مستواي
Nouveau monde|New world|Nuevo mundo|عالم جديد
NOUVEAU MONDE|NEW WORLD|NUEVO MUNDO|عالم جديد
MONDE|WORLD|MUNDO|عالم
Monde|World|Mundo|عالم
Niveau suivant|Next level|Siguiente nivel|المستوى التالي
Niveau|Level|Nivel|المستوى
Niv.|Lv.|Nv.|م.
À venir|Soon|Pronto|قريباً
Ici|Here|Aquí|هنا
Jouer|Play|Jugar|العب
Plein|Full|Lleno|ممتلئ
Retour|Back|Volver|عودة
Fermer|Close|Cerrar|إغلاق
D’autres mondes t’attendent…|More worlds await…|Te esperan más mundos…|عوالم أخرى بانتظارك…
Termine le niveau|Beat level|Supera el nivel|أكمل المستوى
pour ouvrir le passage.|to open the way.|para abrir el camino.|لفتح الطريق.
Baie des flocons|Snowflake Bay|Bahía de nieve|خليج الثلج
Sources fleuries|Blossom Springs|Fuentes floridas|ينابيع الزهور
Palais des aurores|Aurora Palace|Palacio boreal|قصر الشفق
Moulin ambré|Amber Mill|Molino ámbar|طاحونة العنبر
Forêt lumière|Glowing Forest|Bosque de luz|غابة النور
Village étoilé|Starry Village|Pueblo estelar|قرية النجوم
Cadeau du jour|Daily gift|Regalo diario|هدية اليوم
Coffre rare|Rare chest|Cofre raro|صندوق نادر
Récupérer|Claim|Recoger|استلام
Reçu !|Claimed!|¡Recibido!|تم الاستلام!
Stock|Stock|Reserva|المخزون
Dans ton coffre|In storage|En tu cofre|في صندوقك
Un coup de plus quand tu en as besoin.|An extra move when you need it.|Un movimiento extra cuando lo necesites.|حركة إضافية عند الحاجة.
Garder pour plus tard|Save for later|Guardar para luego|حفظ لوقت لاحق
Voir mes cadeaux|My gifts|Mis regalos|هداياي
15 min de vies infinies|15 min unlimited lives|15 min de vidas infinitas|حياة غير محدودة 15 د
En réserve|In storage|En reserva|في المخزون
Activer|Activate|Activar|تفعيل
Activé|Active|Activo|مفعّل
Dans|In|En|بعد
Mes 7 cadeaux|My 7 gifts|Mis 7 regalos|هداياي السبع
Calendrier · 7 jours|7-day calendar|Calendario · 7 días|تقويم 7 أيام
Un coup bonus par jour. Le 7ᵉ jour, tu gagnes aussi un coffre rare. Aucun jour perdu en cas d’absence.|One extra move a day. Get a rare chest on day 7. Missed days never reset progress.|Un movimiento al día y un cofre raro el día 7. Las ausencias no reinician el progreso.|حركة يومياً وصندوق نادر في اليوم السابع. الغياب لا يعيد العداد.
Jour|Day|Día|اليوم
À demain !|See you tomorrow!|¡Hasta mañana!|إلى الغد!
Roue du jour|Daily spin|Ruleta diaria|عجلة اليوم
Roue|Spin|Ruleta|العجلة
Lots d’objets|Item packs|Lotes|حزم الأدوات
Lots|Packs|Lotes|الحزم
Sans pub|Ad-free|Sin publi|دون إعلان
Un tour par jour|One spin a day|Un giro al día|دورة يومياً
Tourner|Spin|Girar|تدوير
Pub · 10 s|Ad · 10s|Anuncio · 10 s|إعلان · 10 ث
Regarde la pub en entier pour tourner.|Watch the full ad to spin.|Mira el anuncio completo para girar.|شاهد الإعلان كاملاً للتدوير.
Bonne chance !|Good luck!|¡Suerte!|حظاً موفقاً!
Vies ∞ · 15 min|Lives ∞ · 15 min|Vidas ∞ · 15 min|حياة ∞ · 15 د
MODE TEST · AUCUN DÉBIT|TEST MODE · NO CHARGE|MODO PRUEBA · GRATIS|وضع تجريبي · دون رسوم
Vies illimitées, aucune publicité et un tour de roue par jour.|Unlimited lives, no ads and one spin a day.|Vidas infinitas, sin anuncios y un giro diario.|حياة غير محدودة ودورة يومية ودون إعلانات.
Les lots contiennent seulement des aides débloquées. Le gel reste réservé aux défis.|Packs only include unlocked items. Freeze is reserved for challenges.|Solo incluye ayudas desbloqueadas. Hielo se reserva para los retos.|تتضمن الحزم أدوات مفتوحة فقط. التجميد للتحديات.
Prix indicatifs. Essai gratuit sur cet appareil.|Sample prices. Free test on this device.|Precios orientativos. Prueba gratis en este dispositivo.|أسعار تقريبية. تجربة مجانية على هذا الجهاز.
Sans pub à vie|Ad-free forever|Sin anuncios de por vida|دون إعلانات مدى الحياة
Premium activé|Premium active|Premium activo|بريميوم مفعّل
Simuler cet achat sans paiement ?|Try this purchase without paying?|¿Simular la compra sin pagar?|تجربة الشراء دون دفع؟
Désactiver le Premium de test ?|Turn off test Premium?|¿Desactivar Premium de prueba?|إيقاف بريميوم التجريبي؟
Désactiver|Turn off|Desactivar|إيقاف
Essayer|Try|Probar|تجربة
Aucun prélèvement.|No charge.|Sin cargo.|دون رسوم.
`
const gamePhrases=`
Objets|Items|Objetos|أدوات
Mes objets|My items|Mis objetos|أدواتي
Marteau|Hammer|Martillo|مطرقة
Éclair|Bolt|Rayo|برق
éclairs|bolts|rayos|برق
Bouclier|Shield|Escudo|درع
bouclier|shield|escudo|درع
Gel|Freeze|Hielo|تجميد
Brise un rocher sans jouer de coup.|Break a rock for free.|Rompe una roca sin gastar turno.|اكسر صخرة دون حركة.
Protège ta vie pour cet essai.|Protect this life.|Protege esta vida.|احمِ حياتك في هذه المحاولة.
Ajoute deux coups à cet essai.|Add two moves.|Añade dos movimientos.|أضف حركتين.
Immobilise un animal mobile.|Stop a moving animal.|Detén a un animal.|أوقف حيواناً متحركاً.
Touche un objet disponible pour l’utiliser une fois. Seul le bouclier préserve les trois étoiles.|Tap an item to use it once. Only the shield keeps three stars possible.|Usa un objeto una vez. Solo el escudo permite tres estrellas.|اضغط لاستخدام أداة مرة. الدرع فقط يحافظ على النجوم الثلاث.
Gagne un bouclier à 3 victoires et un coffre rare à 5. Seuls les nouveaux niveaux comptent.|Beat 3 new levels for a shield and 5 for a rare chest.|Gana 3 niveles nuevos para un escudo y 5 para un cofre raro.|فز بثلاثة مستويات جديدة للدرع وخمسة لصندوق نادر.
Aucun objet utile ici.|No useful items here.|Sin objetos útiles.|لا أدوات مفيدة هنا.
Choisis un rocher à briser.|Choose a rock to break.|Elige una roca.|اختر صخرة لكسرها.
Touche ailleurs sur la grille pour annuler.|Tap elsewhere to cancel.|Toca fuera para cancelar.|اضغط في مكان آخر للإلغاء.
Marteau rangé.|Hammer put away.|Martillo guardado.|تم حفظ المطرقة.
Ce rocher sert de frein !|You need that rock!|¡Necesitas esa roca!|تحتاج إلى هذه الصخرة!
Essaie un autre rocher. Marteau conservé.|Try another rock. Hammer kept.|Prueba otra roca. Conservas el martillo.|جرّب صخرة أخرى. لم تستهلك المطرقة.
Coup bonus|Extra move|Movimiento extra|حركة إضافية
Coups bonus|Extra moves|Movimientos extra|حركات إضافية
coup bonus|extra move|movimiento extra|حركة إضافية
Un coup en plus !|One extra move!|¡Un movimiento más!|حركة إضافية!
Deux étoiles maximum avec le bonus.|Up to two stars with a bonus.|Hasta dos estrellas con ayuda.|نجمتان كحد أقصى مع المكافأة.
Deux étoiles maximum avec cette aide.|Up to two stars with help.|Máximo dos estrellas con ayuda.|نجمتان كحد أقصى مع المساعدة.
Récupère un coup bonus dans le coffre chaque jour ou réussis un nouveau niveau qui se termine par 0 ou 5.|Claim a daily move or beat a new level ending in 0 or 5.|Recoge un movimiento diario o gana un nivel que termine en 0 o 5.|خذ حركة يومية أو أكمل مستوى جديداً ينتهي بصفر أو خمسة.
Tes vies|Lives|Tus vidas|حياتك
Toutes tes vies sont disponibles !|Full lives!|¡Vidas completas!|كل الحيوات متاحة!
Prochaine vie dans|Next life in|Próxima vida en|حياة جديدة بعد
Une vie revient toutes les 20 minutes. Tu en perds une en cas de défaite ou si tu quittes après un coup.|One life every 20 minutes. Lose one for losing or leaving after moving.|Una vida cada 20 minutos. Pierdes una al perder o salir tras mover.|حياة كل 20 دقيقة. تخسر واحدة عند الخسارة أو الانسحاب بعد التحرك.
Pub maison|Test ad|Anuncio de prueba|إعلان تجريبي
PUBLICITÉ|AD|ANUNCIO|إعلان
Tour de roue|Spin|Giro|دورة
Quitter sans récompense|Skip reward|Salir sin premio|الخروج دون مكافأة
Une valise mystérieuse…|A mystery suitcase…|Una maleta misteriosa…|حقيبة غامضة…
Fais monter les enchères !|Raise your bid!|¡Sube la apuesta!|ارفع المزايدة!
Découvre ton trésor !|Find your treasure!|¡Descubre tu tesoro!|اكتشف كنزك!
Vies illimitées|Unlimited lives|Vidas infinitas|حياة غير محدودة
Vies|Lives|Vidas|حيوات
vie|life|vida|حياة
dans|in|en|بعد
Tes indices|Hints|Tus pistas|تلميحاتك
Un indice montre jusqu’à deux mouvements, l’un après l’autre. Touche les flèches pour les jouer.|A hint shows two moves in sequence. Tap the arrows.|Una pista muestra dos movimientos seguidos. Toca las flechas.|يكشف التلميح حركتين متتاليتين. اضغط الأسهم.
La première victoire de chaque niveau rapporte un indice. Tu peux en garder 3 au maximum.|Earn one hint per new level. Hold up to three.|Una pista por cada nivel nuevo. Guarda hasta tres.|تلميح عند أول فوز في كل مستوى. الحد الأقصى ثلاثة.
Plus d’indices|No hints left|Sin pistas|نفدت التلميحات
Réussis un nouveau niveau pour gagner un indice. Tu peux en garder trois.|Beat a new level to earn a hint. Hold up to three.|Gana un nivel nuevo para obtener una pista. Máximo tres.|أكمل مستوى جديداً لكسب تلميح. الحد ثلاثة.
Indice utilisé · 1 étoile maximum|Hint used · 1 star max|Pista usada · 1 estrella|تلميح · نجمة واحدة
Bonus utilisé · 2 étoiles maximum|Bonus used · 2 stars max|Ayuda · 2 estrellas|مساعدة · نجمتان
Indices|Hints|Pistas|تلميحات
Indice|Hint|Pista|تلميح
indice|hint|pista|تلميح
Plus assez de coups pour gagner.|Not enough moves to win.|Faltan movimientos.|لا توجد حركات كافية.
Ton indice est conservé.|Hint kept.|Conservas la pista.|احتفظت بالتلميح.
Cache le manchot !|Hide the penguin!|¡Esconde al pingüino!|أخفِ البطريق!
Glisse le glaçon vers la droite sur le manchot.|Slide right onto the penguin.|Desliza a la derecha hasta el pingüino.|حرّك الجليد يميناً فوق البطريق.
Rejoins le renard !|Reach the fox!|¡Alcanza al zorro!|الحق بالثعلب!
La glace s’arrête au bord de la grille.|Ice stops at the edge.|El hielo se detiene en el borde.|يتوقف الجليد عند الحافة.
Cache les animaux avant le festin !|Hide them before dinner!|¡Escóndelos antes del festín!|أخفِ الحيوانات قبل الوليمة!
Les rochers et les autres blocs freinent la glace.|Rocks and blocks stop the ice.|Las rocas y los bloques frenan el hielo.|توقف الصخور والمكعبات الجليد.
Choisis une direction.|Choose a direction.|Elige una dirección.|اختر اتجاهاً.
Glisse le bloc ou touche une flèche.|Slide the block or tap an arrow.|Desliza el bloque o toca una flecha.|اسحب المكعب أو اضغط سهماً.
Glisse vers le haut|Slide up|Desliza arriba|اسحب للأعلى
Glisse vers le bas|Slide down|Desliza abajo|اسحب للأسفل
Glisse à gauche|Slide left|Desliza a la izquierda|اسحب لليسار
Glisse à droite|Slide right|Desliza a la derecha|اسحب لليمين
Touche la flèche pour voir le coup suivant.|Tap the arrow for the next move.|Toca la flecha para ver el siguiente paso.|اضغط السهم لرؤية الحركة التالية.
Touche la flèche ou glisse le bloc éclairé.|Tap the arrow or slide the lit block.|Toca la flecha o desliza el bloque iluminado.|اضغط السهم أو حرّك المكعب المضيء.
Passage bloqué !|Blocked!|¡Bloqueado!|مغلق!
Aucun coup perdu.|No move lost.|No pierdes turno.|لم تخسر حركة.
Choisis un bloc de glace.|Choose an ice block.|Elige un bloque.|اختر مكعباً.
Les rochers et les autres blocs le freinent.|Rocks and blocks stop it.|Las rocas y los bloques lo frenan.|توقفه الصخور والمكعبات.
Ce bloc est coincé.|This block is stuck.|Bloque atascado.|هذا المكعب عالق.
Déplace d’abord un bloc voisin.|Move a nearby block first.|Mueve otro bloque primero.|حرك مكعباً مجاوراً أولاً.
Dernier coup avant le festin !|Last move before dinner!|¡Último movimiento!|آخر حركة قبل الوليمة!
Cache tous les animaux.|Hide every animal.|Esconde a todos.|أخفِ كل الحيوانات.
Puis cache tous les animaux.|Then hide all animals.|Después esconde a todos.|ثم أخفِ الجميع.
Percute les caisses pour les casser.|Hit crates to break them.|Golpea las cajas para romperlas.|اصطدم بالصناديق لكسرها.
Le miel arrête les glaçons.|Honey stops the ice.|La miel detiene el hielo.|العسل يوقف الجليد.
Attrape la clé pour ouvrir la porte.|Grab the key to open the gate.|Busca la llave para abrir la puerta.|خذ المفتاح لفتح الباب.
Le vortex mène à l’autre portail.|The vortex leads to the other portal.|El vórtice lleva al otro portal.|الدوامة تنقلك للبوابة الأخرى.
Glace fragile|Thin ice|Hielo frágil|جليد هش
Après ton passage, la glace devient un trou.|Crossing the ice leaves a hole.|Al pasar queda un agujero.|يتحول الجليد إلى حفرة بعد المرور.
Fais exploser la bombe !|Trigger the bomb!|¡Activa la bomba!|فجّر القنبلة!
Elle détruit les rochers qui la touchent.|It breaks nearby rocks.|Rompe las rocas contiguas.|تكسر الصخور المجاورة.
Suis la flèche|Follow the arrow|Sigue la flecha|اتبع السهم
Elle dévie le glaçon dans sa direction.|It changes the ice direction.|Desvía el hielo en su dirección.|يغير اتجاه الجليد.
L’aimant attire la glace|Magnets pull ice|El imán atrae el hielo|المغناطيس يجذب الجليد
Passe juste à côté pour y être attiré.|Pass next to it to be pulled in.|Pasa cerca para que te atraiga.|مر بجواره لينجذب المكعب.
Il change de place !|It moves!|¡Se mueve!|إنه يتحرك!
À chaque coup, il saute entre les deux cases.|It jumps between the tiles each turn.|Salta entre dos casillas en cada turno.|يقفز بين المربعين بعد كل حركة.
Deux fois sur le même animal|Cover it twice|Cúbrelo dos veces|غطِّ الحيوان مرتين
Couvre la cible gelée, libère-la et reviens.|Cover it, uncover it and return.|Cúbrelo, libera y vuelve.|غطّه ثم ابتعد وعد إليه.
La glace est brisée !|Ice cracked!|¡Hielo roto!|انكسر الجليد!
Retire le bloc, puis recouvre l’animal.|Move away and cover it again.|Retira el bloque y vuelve a cubrir.|ابتعد ثم غطِّ الحيوان مجدداً.
Dans la brume|In the mist|En la niebla|في الضباب
Au premier coup, le brouillard se lève.|The first move clears the fog.|La niebla se despeja al mover.|يزول الضباب بعد أول حركة.
Tous cachés !|All hidden!|¡Todos a salvo!|اختبأ الجميع!
Monde parfait !|Perfect world!|¡Mundo perfecto!|عالم مثالي!
Gloups a gagné !|Gloups wins!|¡Ganó Gloups!|فاز غلوبس!
Gloups passe à table !|Dinner time!|¡Hora de comer!|وقت الطعام!
Gloups a avalé le dernier animal visible.|Gloups ate the last visible animal.|Gloups se comió al último animal visible.|أكل غلوبس آخر حيوان ظاهر.
Gloups a avalé les|Gloups ate the|Gloups se comió|أكل غلوبس
animaux restés visibles.|visible animals.|animales visibles.|حيوانات ظاهرة.
Réserve pleine|Hints full|Pistas llenas|التلميحات ممتلئة
Série de|Streak of|Racha de|سلسلة
Un œuf t’attend au refuge !|An egg is waiting at home!|¡Tienes un huevo en el refugio!|بيضة في الملجأ!
Débloqué|Unlocked|Desbloqueado|تم الفتح
Recommencer|Restart|Reiniciar|أعد المحاولة
Retour à la carte|Back to map|Volver al mapa|العودة للخريطة
Quitter|Leave|Salir|خروج
Continuer|Continue|Continuar|متابعة
Tu perdras une vie en quittant ce niveau.|Leaving costs a life.|Salir cuesta una vida.|ستفقد حياة إذا خرجت.
Ta vie est protégée.|Life protected.|Vida protegida.|حياتك محمية.
Vie conservée|Life saved|Vida salvada|تم حفظ الحياة
Carte|Map|Mapa|الخريطة
Rejouer|Replay|Repetir|إعادة
Réessayer|Retry|Reintentar|حاول مجدداً
Compris|Got it|Entendido|حسناً
Partie reprise.|Game resumed.|Partida reanudada.|استؤنف اللعب.
coups déjà joués.|moves played.|movimientos hechos.|حركات سابقة.
coups restants|moves left|mov. restantes|حركات متبقية
coup restant|move left|mov. restante|حركة متبقية
cachés|hidden|ocultos|مخفية
caché|hidden|oculto|مخفي
sans indice|without hints|sin pistas|دون تلميحات
coups|moves|movimientos|حركات
coup|move|movimiento|حركة
restantes|left|restantes|متبقية
restante|left|restante|متبقية
minimum|min.|mínimo|الحد الأدنى
en|in|en|في
Glace émeraude|Emerald ice|Hielo esmeralda|جليد زمردي
Glace fraise|Berry ice|Hielo de fresa|جليد الفراولة
Glace dorée|Golden ice|Hielo dorado|جليد ذهبي
Gloups corail|Coral Gloups|Gloups coral|غلوبس المرجاني
Gloups menthe|Mint Gloups|Gloups menta|غلوبس النعناعي
Couronne|Crown|Corona|تاج
Pirate|Pirate|Pirata|قرصان
Magicien|Wizard|Mago|ساحر
Bonnet|Beanie|Gorro|قبعة
Porté|Equipped|Equipado|مستخدم
Porter|Wear|Usar|ارتداء
`
const newPhrases=`
Choisir un défi|Choose a challenge|Elegir un reto|اختر تحدياً
Gloups, le monstre|Gloups the monster|Gloups, el monstruo|الوحش غلوبس
Grille des défis|Puzzle board|Tablero del reto|لوحة التحدي
Recommencer le défi|Restart challenge|Reiniciar el reto|إعادة التحدي
Ce pseudo est réservé aux invités.|This nickname is for guests only.|Este apodo está reservado para invitados.|هذا الاسم مخصص للضيوف.
Mot de passe non modifié. Demande un nouveau code et choisis un autre mot de passe.|Password unchanged. Request a new code and use a different password.|Contraseña sin cambios. Pide otro código y elige una contraseña distinta.|لم تتغير كلمة المرور. اطلب رمزاً جديداً واختر كلمة مرور أخرى.
Vies et recharge|Lives and recharge|Vidas y recarga|المحاولات والتجديد
Comment gagner des indices|How to earn hints|Cómo ganar pistas|كيفية كسب التلميحات
Boutique et cadeaux|Shop and gifts|Tienda y regalos|المتجر والهدايا
Règles|Rules|Reglas|القواعد
éclair|bolt|rayo|برق

Suivant|Next|Siguiente|التالي
Précédent|Back|Anterior|السابق
Passer|Skip|Saltar|تخطّ
Ma réserve|My inventory|Mi inventario|مخزوني
Lot ajouté !|Pack added!|¡Lote añadido!|تمت إضافة الحزمة!
En partie, touche +1 pour ajouter un coup. Une fois par essai.|Tap +1 in a level for one extra move per attempt.|Pulsa +1 en un nivel para sumar un movimiento por intento.|اضغط على ‎+1 أثناء اللعب لتحصل على حركة إضافية مرة في كل محاولة.
En partie, ouvre Objets pour utiliser une aide compatible avec le niveau.|Open Items in a level to use a suitable boost.|Abre Objetos en un nivel para usar una ayuda disponible.|افتح الأدوات أثناء اللعب لاستخدام ما يناسب المرحلة.
Fleurs et œufs au refuge, coffres rares dans le coffre.|Find flowers and eggs in your shelter and rare chests in the chest menu.|Busca flores y huevos en el refugio y cofres raros en el menú de cofres.|الزهور والبيض في الملجأ والصناديق النادرة في قائمة الصندوق.
Œuf du refuge|Shelter egg|Huevo del refugio|بيضة للملجأ
Fleur du refuge|Shelter flower|Flor del refugio|زهرة للملجأ
Bouquet|Bouquet|Ramo|باقة
Trois coups|Three moves|Tres movimientos|ثلاث حركات
Garde tes étoiles !|Keep your stars!|¡Guarda tus estrellas!|احفظ نجومك!
Un compte te permet de reprendre ta partie sur un autre téléphone.|Create an account to continue playing on another phone.|Crea una cuenta para seguir jugando en otro teléfono.|أنشئ حساباً لمتابعة اللعب على هاتف آخر.
Plus tard|Later|Más tarde|لاحقاً
Ne plus me le rappeler|Don’t remind me again|No volver a recordármelo|لا تذكرني مرة أخرى
Cache le lapin|Hide the rabbit|Esconde al conejo|أخفِ الأرنب
Fais glisser le glaçon vers la droite. Il file jusqu’au bord et recouvre le lapin.|Swipe the ice to the right. It slides to the edge and covers the rabbit.|Desliza el hielo a la derecha. Llega al borde y cubre al conejo.|اسحب مكعب الثلج إلى اليمين. سينزلق إلى الحافة ويغطي الأرنب.
Tu peux aussi toucher le glaçon puis la flèche.|Or tap the ice and then the arrow.|También puedes tocar el hielo y luego la flecha.|يمكنك أيضاً لمس المكعب ثم السهم.
Vise le bon arrêt|Plan your stop|Calcula la parada|حدّد نقطة التوقف
Un rocher ou un autre glaçon bloque la glissade. Le bloc s’arrête juste avant.|Ice stops just before a rock or another ice block.|El hielo se detiene justo antes de una roca o de otro bloque de hielo.|يتوقف المكعب قبل الصخرة أو أي مكعب آخر مباشرة.
Ici, le rocher place le glaçon sur le renard.|Here, the rock stops the ice on the fox.|Aquí la roca detiene el hielo sobre el zorro.|هنا توقف الصخرة المكعب فوق الثعلب.
Surveille les coups|Watch your moves|Cuenta tus movimientos|راقب عدد الحركات
Chaque glissade coûte un coup. Cache tous les animaux avant que Gloups ne les croque !|Each slide costs one move. Hide all the animals before Gloups eats them!|Cada deslizamiento cuesta un movimiento. ¡Escóndelos a todos antes de que Gloups se los coma!|كل انزلاق يكلفك حركة. أخفِ كل الحيوانات قبل أن يلتهمها غلوبس!
Besoin d’aide ?|Need help?|¿Necesitas ayuda?|تحتاج للمساعدة؟
Touche Indice pour voir jusqu’à deux mouvements. Suis les flèches colorées.|Tap Hint to see up to two moves. Follow the colored arrows.|Pulsa Pista para ver hasta dos movimientos. Sigue las flechas de colores.|اضغط على تلميح لترى حركتين كحد أقصى. اتبع الأسهم الملونة.
Chaque nouveau niveau réussi rend un indice. Tu peux en garder trois.|Beat a new level to earn a hint. You can keep up to three.|Cada nivel nuevo superado te da una pista. Puedes guardar tres.|كل مرحلة جديدة تجتازها تمنحك تلميحاً. يمكنك الاحتفاظ بثلاثة.
Utilise ta réserve|Use your inventory|Usa tu inventario|استخدم مخزونك
Le bouton +1 ajoute un coup par essai. Le petit nombre indique ta réserve.|Tap +1 for one more move per attempt. The small number shows your stock.|Pulsa +1 para sumar un movimiento por intento. La cifra pequeña indica cuántos te quedan.|يضيف زر ‎+1 حركة لكل محاولة. الرقم الصغير يوضح مخزونك.
Dès le niveau 3, ouvre Objets pour utiliser un éclair. Il ajoute deux coups.|From level 3, open Items to use lightning. It adds two moves.|Desde el nivel 3, abre Objetos para usar un rayo. Suma dos movimientos.|من المرحلة 3 افتح الأدوات لاستخدام البرق. يضيف حركتين.
À toi de jouer !|Your turn!|¡Te toca!|دورك الآن!
Décroche trois étoiles en gagnant avec le minimum de coups sans aide.|Win in the fewest moves without help for three stars.|Gana sin ayuda en el mínimo de movimientos para conseguir tres estrellas.|اربح بأقل عدد من الحركات دون مساعدة لتحصل على ثلاث نجوم.
Retrouve ce guide dans Paramètres et les règles de chaque obstacle avec le bouton ? du niveau.|Open Settings to review this guide. Tap ? in a level to learn about its obstacles.|Revisa esta guía en Ajustes. Pulsa ? en el nivel para conocer los obstáculos.|راجع هذا الدليل في الإعدادات. اضغط على زر الاستفهام في المرحلة لمعرفة قواعد العقبات.
J’ai déjà un code ou un lien|I have a code or link|Tengo un código o enlace|لدي رمز أو رابط
Code reçu par e-mail|Email code|Código del correo|رمز البريد الإلكتروني
Saisis le code du message sans quitter le jeu.|Enter your email code here in the game.|Escribe aquí el código del correo sin salir del juego.|أدخل الرمز الوارد في البريد هنا داخل اللعبة.
Utiliser un code|Use a code|Usar un código|استخدام رمز
J’ai reçu un lien|I received a link|Recibí un enlace|وصلني رابط
Renvoyer le message|Resend email|Reenviar correo|إعادة إرسال الرسالة
Réessaie dans une minute.|Try again in one minute.|Inténtalo en un minuto.|حاول بعد دقيقة.
Consulte ta boîte de réception.|Check your inbox.|Revisa tu correo.|راجع بريدك الوارد.
Envoi impossible. Réessaie plus tard.|Could not send. Try again later.|No se pudo enviar. Inténtalo más tarde.|تعذر الإرسال. حاول لاحقاً.
Code ou lien invalide ou expiré. Demande un nouveau message.|Code or link invalid or expired. Request a new email.|Código o enlace inválido o caducado. Pide otro correo.|الرمز أو الرابط غير صالح أو منتهي الصلاحية. اطلب رسالة أخرى.
stock|stock|reserva|المخزون
`
const originalsByNode=new WeakMap();
let localeObserver;
function initLocale(){
 localeObserver?.disconnect();
 const locale=read('lang','fr');
 language=['fr','en','es','ar'].includes(locale)?locale:'fr';document.documentElement.lang=language;
 const col=['fr','en','es','ar'].indexOf(language),dictionary=new Map((phrases+gamePhrases+newPhrases).trim().split('\n').filter(Boolean).map(s=>{const parts=s.split('|');return [parts[0],parts[col]]}));
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const worlds={
 en:['Bay','Springs','Palace','Mill','Forest','Village'],
 es:['Bahía','Fuentes','Palacio','Molino','Bosque','Pueblo'],
 ar:['خليج','ينابيع','قصر','طاحونة','غابة','قرية']};
 const suffix={
 en:['Sunrise','Wind','Sunset','Firefly','Crystal','Solstice','Dream','Mist','Star','Ice','Pearl','Snow','Wonder','Jade','Sun','Moon'],
 es:['del alba','del viento','del ocaso','de luciérnagas','de cristal','del solsticio','de sueños','de niebla','de estrellas','de hielo','de nácar','de nieve','de maravillas','de jade','del sol','de luna'],
 ar:['الشروق','الرياح','الغروب','اليراعات','البلور','الانقلاب','الأحلام','الضباب','النجوم','الجليد','اللؤلؤ','الثلج','العجائب','اليشم','الشمس','القمر']};
 const places=new Map(language==='fr'?[]:zones.slice(6).map((z,j)=>{
  const a=worlds[language][j%6],b=suffix[language][Math.floor(j/6)];
  return [z.name,language==='en'?b+' '+a:a+' '+b]
 }));
 for(const [from,to] of places)dictionary.set(from,to);
 const regex=new RegExp('(^|[^a-zA-ZÀ-ÿ])('+[...dictionary.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?=$|[^a-zA-ZÀ-ÿ])','g');
 const tr=s=>language==='fr'?s:places.get(s)||s.replace(regex,(_,space,source)=>space+dictionary.get(source));
 function translate(node,key,value,write){
  let fields=originalsByNode.get(node);
  if(!fields){fields={};originalsByNode.set(node,fields)}
  const last=fields[key],source=last?.result===value?last.source:value;
  const result=tr(source);fields[key]={source,result};
  if(result!==value)write(result)
 }
 function visit(node){
  if(node.nodeType===3){
   if(node.parentNode?.matches('.rankrow span,.copy,#petName,.nickname,.guestID')||!node.data.trim())return;
   translate(node,'text',node.data,s=>node.data=s)
  }else if(node.nodeType===1){
   for(const attr of attrs)if(node.hasAttribute(attr))translate(node,attr,node.getAttribute(attr),s=>node.setAttribute(attr,s));
   node.childNodes.forEach(visit)
  }
 }
 const attrs=['aria-label','placeholder','title'],config={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs};
 visit($('stage'));
 if(language==='fr')return;
 localeObserver=new MutationObserver(changes=>{
  localeObserver.disconnect();
  for(const change of changes){
   if(change.type==='childList')change.addedNodes.forEach(visit);
   else visit(change.target)
  }
  localeObserver.observe($('stage'),config)
 });
 localeObserver.observe($('stage'),config)
}
