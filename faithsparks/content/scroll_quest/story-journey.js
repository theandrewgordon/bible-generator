/* Playable episodes. Each row binds to a permanent save ID and an actual
   story beat. Lines are narration, never invented quotations. */
(()=>{
'use strict';
const scripts={};
function episode(id,when,passage,...steps){
  scripts[id]={when,passage,steps:steps.map(line=>{
    const [place,role,kind,object,action,text]=line.split('|');
    if(!text)throw Error('Missing story cue in '+id);
    return {place,role,kind,object,action,text};
  })};
}
episode('1-1','name','Genesis 2:19–25',
 'garden|Adam|walk|sheep|Look for a companion|Adam named the animals. But none of them was a helper fit for him.',
 'garden|Adam|rest|tree|Rest in the shade|God put Adam into a deep sleep. From one of his ribs God made a woman.',
 'garden|Eve|meet|tree|Meet Adam|God brought the woman to Adam. At last he had a companion like himself!');
scripts['1-1'].opening={passage:'Genesis 2:7–18',steps:[
 {place:'garden',role:'Adam',kind:'spring',object:'tree',action:'Follow the river into Eden',text:'God formed the man from dust and breathed life into him. A river watered the garden where God put him.'},
 {place:'garden',role:'Adam',kind:'listen',object:'tree',action:'Stop and listen by the tree',text:'God gave Adam the garden to tend. He could eat from every tree except the tree of the knowledge of good and evil. Eating from it meant death.'}
]};
episode('1-2','fruit','Genesis 3:1–24',
 'garden|Adam|hide|tree|Shelter behind the tree|The serpent deceived Eve. She and Adam ate the forbidden fruit. They tried to hide from God.',
 'garden|Eve|walk|cloth|Come out of hiding|God called them. They blamed others. God judged their sin and made clothes for them.',
 'night|Adam|run|gate|Face the way out|Death had entered the world. God sent Adam and Eve out of the garden.');
episode('1-3','after','Genesis 7:11–24',
 'ark|Noah|walk|gate|Go inside with the family|The LORD shut Noah in with his family and the animals.',
 'ark|Noah|climb|window|Look out over the flood|The water lifted the ark. The people outside died in the flood. God kept those in the ark safe.');
episode('1-4','start','Genesis 8:6–19',
 'ark|Noah|lift|window|Open the window|Noah opened the window he had made in the ark. First he sent out a raven.',
 'ark|Noah|release|dove|Send the dove a second time|Noah waited seven more days. What would the dove find this time?',
 'ark|Noah|release|dove|Let the dove fly once more|Seven more days passed. Noah sent out the dove again.');
episode('1-5','route','Genesis 11:1–9',
 'town|Brick maker|build|tower|Fit the baked bricks|The builders wanted a great name for themselves. They wanted to stay together in one place.',
 'town|Builder|signal|gate|Match the silent gestures|The LORD confused their speech. They could no longer understand each other. The work stopped and the people scattered.');
episode('2-1','camp','Genesis 15:1–6',
 'night|Abram|walk|tent|Step outside the tent|Years later, Abram asked who would inherit his household. He still had no child. God brought him outside.',
 'night|Abram|seek|star|Look up at the stars|God promised Abram more descendants than he could count. Abram believed the LORD.');
scripts['2-1'].opening={passage:'Genesis 12:1–5',steps:[
 {place:'town',role:'Abram',kind:'walk',object:'house',action:'Leave the family home',text:'The LORD told Abram to leave his country. He would show Abram where to go and bless all families through him.'}
]};
episode('2-4','altar','Genesis 22:13–14',
 'hill|Isaac|ramInstead|ram|Look beside the thicket|Abraham looked up. A ram was caught by its horns in the thicket.',
 'hill|Abraham|nameMountain|altar|Name this place|Abraham named the place to remember what the LORD had done.');
episode('2-2','start','Genesis 24:1–16',
 'desert|Abraham’s servant|wellPrayer|well|Stop outside the city|Abraham sent his servant to his relatives to find a wife for Isaac. If she would not come, the servant was free of his oath. (Retold)');
episode('2-3','whole',"Genesis 28:10–22",
 "hill|Jacob|ridge|rock|Find shelter before dark|Jacob left Beersheba for Haran. He was running from Esau, who wanted to kill him.",
 "night|Jacob|slide|rock|Set a stone by your head|The sun went down. Jacob lay down to sleep with a stone for his pillow.",
 "night|Jacob|dream|star|Watch the messengers|In a dream a stairway reached to heaven. God’s angels went up and down it.",
 "night|Jacob|hush|star|Listen to the promise|The LORD promised Jacob land and descendants. All families would be blessed through them. God would stay with him and bring him back.",
 "dawn|Jacob|raise|rock|Stand up the same stone|Jacob woke in awe. He set up the stone as a pillar, poured oil on it and named the place Bethel, the house of God.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('2-5','start','Genesis 41:14–44',
 'palace|Joseph|signal|grain|Pair the two dream patterns|Pharaoh saw seven thin cows devour seven healthy ones. Then seven thin ears swallowed seven good ears.',
 'palace|Joseph|walk|king|Explain both dreams to Pharaoh|Joseph said God gave the answer. Seven years of plenty would be followed by seven years of famine.',
 'palace|Joseph|signet|store|Receive Pharaoh’s ring|Pharaoh put Joseph in charge of Egypt. He gave Joseph his signet ring, fine linen and a gold chain.');
episode('2-6','brothers','Genesis 44–45',
 'desert|Judah|seek|cup|Look in Benjamin’s sack|Joseph’s steward found the silver cup. Would the brothers abandon Benjamin as they once abandoned Joseph?',
 'palace|Judah|walk|king|Offer to stay in his place|Judah begged to be the servant instead. He could not bear to bring his father more grief.',
 'palace|Joseph|walk|family|Tell your brothers who you are|Joseph wept, revealed his name and embraced Benjamin. God had sent Joseph ahead to preserve life.');
episode('3-1','whole',"Exodus 1:22–2:10",
 "river|Moses’ sister|bank|reeds|Keep the basket in sight|Pharaoh ordered every newborn Hebrew boy thrown into the Nile. After hiding her son for three months, his mother laid him in a waterproof basket among the reeds.",
 "river|Moses’ sister|lookout|reeds|Climb to see over the reeds|His sister watched from a distance. Pharaoh’s daughter came to bathe and sent her servant to fetch the basket.",
 "river|Moses’ sister|hush|queen|Listen for the baby|The baby was crying. The princess knew he was Hebrew and felt sorry for him.",
 "river|Moses’ sister|call|queen|Offer to find a nurse|His sister offered to find a Hebrew woman to nurse him. The princess said to go.",
 "field|Moses’ sister|dash|house|Run back for his mother|The girl brought the baby’s own mother. Pharaoh’s daughter paid her to nurse him.",
 "palace|Moses’ mother|path|queen|Bring him to the princess|When he was older, his mother took him to Pharaoh’s daughter. He became her son. She named him Moses because she drew him out of the water.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('3-2','ridge','Exodus 3–4',
 'hill|Moses|holyGround|bush|Stop at the line|Moses answered, “Here I am.” God told him to come no closer and to take off his sandals. This was holy ground. (Exodus 3:4–5, retold)');
episode('3-9','start','Exodus 5–10',
 'palace|Aaron|walk|king|Deliver God’s demand|Moses and Aaron told Pharaoh to let God’s people go. Pharaoh refused.',
 'river|Egyptian witness|run|reeds|Get past the frogs|Water turned to blood. Frogs came into homes. Lice, flies, death among livestock, boils, hail, locusts and darkness would follow.');
episode('3-3','home','Exodus 12:21–42',
 'night|Israelite elder|mark|gate|Mark the doorway with blood|The families killed the Passover lamb. They put its blood on both doorposts and the lintel.',
 'night|Israelite family|rest|table|Stay inside until morning|The LORD spared the marked houses. Egypt’s firstborn died, even Pharaoh’s son. There was great grief.',
 'desert|Israelite family|carry|bread|Leave with unleavened dough|Pharaoh told Israel to go. They left before their dough had time to rise.');
episode('3-4','start','Exodus 14:10–22',
 'desert|Israelite lookout|climb|rock|Look back toward the chariots|Pharaoh’s army was coming. The people were terrified, trapped between soldiers and the sea.',
 'sea|Moses|walk|staff|Stretch out the rod|The LORD drove back the water through the night. Israel crossed the sea on dry ground.');
episode('3-5','share','Exodus 16:19–30; 17:1–7',
 'desert|Israelite family|seek|bread|Compare the morning portions|Ordinary leftovers spoiled. On day six God gave enough to keep for the Sabbath.',
 'desert|Israelite family|rest|tent|Rest on the seventh day|The people rested. Later at Rephidim there was no water.',
 'hill|Moses|walk|rock|Go to the rock with the elders|Moses followed God’s command and struck the rock. God gave the people water.');
episode('3-6','route','Exodus 19:16–20',
 'night|Moses|thirdDay|tent|Lead the people out of camp|On the third morning there was thunder and lightning. A thick cloud covered Sinai. The people trembled.');
episode('3-7','gifts','Exodus 36:1–7; 40:34–38',
 'desert|Bezalel|build|cloth|Weave the curtain|God gave the workers skill. The people brought more than enough material.',
 'desert|Aholiab|campCall|tent|Tell Moses there is enough|The skilled workers left their work to speak to Moses. In our game, carry his reply across camp.');
episode('3-8','start','Joshua 2:15–21; 6:22–25',
 'town|Rahab|lift|window|Lower the spies by a rope|Rahab helped the two spies escape from her house on the wall.',
 'town|Rahab|mark|window|Tie the scarlet cord|The spies hid in the hills for three days. Rahab tied the cord in the window. After Israel crossed the Jordan, her family needed to stay inside.');
episode('4-1','glean','Ruth 2:3–18',
 'field|Boaz|fieldWelcome|grain|Meet Ruth among the reapers|Earlier that day, Ruth asked to glean behind the reapers. Boaz arrived from Bethlehem and asked who she was. The foreman told him how hard she had worked.',
 'field|Ruth|handfuls|grain|Follow the reapers|After the meal Boaz told the young men to let Ruth glean even among the sheaves. They were to leave extra grain on purpose and never scold her.');
scripts['4-1'].steps[1].roles=['Ruth','Boaz','Reaper 1','Reaper 2'];
episode('4-2','whole',"1 Samuel 3:1–18",
 "night|Samuel|hush|bed|Lie down near the lamp|Samuel served under Eli. One night, before the lamp went out, the LORD called Samuel by name.",
 "night|Samuel|toEli|elder|Run to Eli|Samuel thought Eli needed him. But Eli had not called him. He sent him back to bed.",
 "night|Samuel|echo|bed|Return and listen|The LORD called again. Samuel ran to Eli a second time. Again Eli sent him back.",
 "night|Samuel|third|elder|Answer the third call|This time Eli understood. He told Samuel how to answer if the LORD called again.",
 "night|Samuel|listenFor|bed|Stay and answer the LORD|The LORD called Samuel twice by name. Samuel answered that he was listening. God would judge Eli’s family for his sons’ evil, which Eli had not restrained.",
 "dawn|Samuel|doors|gate|Open the doors at dawn|Samuel lay there until morning. He was afraid to tell Eli what he had heard.",
 "dawn|Samuel|call|elder|Answer Eli honestly|At dawn Samuel was afraid to tell Eli the vision. Then Eli called him.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('4-3','stones','1 Samuel 17:38–51',
 'hill|David|walk|armor|Leave Saul’s armor behind|David had not practiced in Saul’s armor. He faced the giant trusting the LORD.',
 'hill|David|sling|giant|Release one stone at the giant|Goliath mocked David. David came in the name of the LORD.',
 'hill|Israelite soldier|run|shield|Join the pursuit|David killed Goliath and cut off his head with the giant’s sword. The Philistines fled.');
episode('4-4','robe','1 Samuel 24:4–12',
 'cave|David|walk|family|Restrain the men in the cave|David’s conscience troubled him even for cutting Saul’s robe. He would not let his men harm the king.',
 'cave|David|rest|cloth|Wait until Saul leaves|The piece of cloth would show Saul that David had spared him.');
episode('4-5','way','1 Samuel 25:23–42',
 'hill|Abigail|rest|captain|Bow before David|Nabal insulted David. Abigail pleaded with David to avoid needless bloodshed.',
 'hill|David|signal|horn|Call your men back|David blessed God for sending Abigail. He accepted the food and spared the household. Later the LORD struck Nabal and he died.');
episode('4-6','start','1 Kings 5–6',
 'hill|Quarry worker|build|rock|Shape the stone at the quarry|Solomon ordered great stones for the foundation. Each was prepared before it reached the temple.',
 'river|Cedar worker|row|wood|Guide the cedar raft|Hiram sent timber by sea. No hammer or iron tool was heard at the building site.');
episode('5-1','table','1 Kings 17:14–24',
 'town|Widow|seek|bread|Look in the jar again|The flour and oil lasted as the LORD promised. Later the widow’s son became sick and died.',
 'town|Elijah|climb|bed|Go up to the room to pray|Elijah cried out to the LORD for the child. The LORD heard him and restored the boy’s life.',
 'town|Elijah|walk|family|Bring the living child to his mother|The mother knew the word of the LORD was true.');
episode('5-2','tree','1 Kings 19:1–11',
 'desert|Elijah|underTree|tree|Lie down in the shade|Elijah was so weary that he asked the LORD to let him die. He lay down under the tree and slept.');
episode('5-3','after','Jonah 4',
 'desert|Jonah|build|tent|Make a shelter outside Nineveh|Jonah was angry that God had spared the people. He waited to see what would happen.',
 'desert|Jonah|rest|tree|Sit under the shade|God provided a plant, then a worm that damaged it. Jonah grieved for the plant. Should God not care about a whole city?');
episode('5-4','vision','Isaiah 6:5–13',
 'palace|Isaiah|rest|altar|Confess before God|Isaiah said his lips were unclean. A seraph touched them with a coal from the altar. His sin was taken away.',
 'palace|Isaiah|walk|scroll|Answer the call to go|Isaiah offered to go. He would speak to people who would refuse to listen.');
episode('5-5','start','Daniel 3:1–18',
 'palace|Herald|signal|horn|Sound the royal warning|The king ordered everyone to worship his gold image when the music played. Refusal meant death in the furnace.',
 'palace|Shadrach|walk|family|Stand with Meshach and Abednego|The friends would serve God even if he chose not to rescue them.');
episode('5-6','whole',"Daniel 6",
 "town|Daniel|doors|window|Open the windows toward Jerusalem|The officials trapped Daniel with a law. Anyone praying to someone other than the king for thirty days would be thrown to the lions.",
 "town|Daniel|kneel|window|Pray as usual|Daniel knew the law. He still knelt by his open windows three times a day and gave thanks to God.",
 "cave|Darius|slide|stone|Seal the entrance|Darius tried to save Daniel until sunset. He could not change the law. Daniel was thrown into the den and a stone was sealed over it.",
 "night|Darius|vigil|bed|Watch the night pass|The king could neither eat nor sleep. In the den God sent his angel and shut the lions’ mouths.",
 "dawn|Darius|call|rock|Call down to Daniel|At dawn the king called anxiously. Daniel answered! God had sent his angel and Daniel was unharmed.",
 "hill|Daniel|rescue|rock|Come out of the den|Daniel was lifted out unharmed because he trusted God. The king ordered the accusers and their families thrown to the lions. They died. Darius commanded reverence for Daniel’s God.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('5-7','start','Esther 3:8–15; 4:1–17',
 'palace|Royal scribe|mark|scroll|Read the sealed decree|Haman plotted to kill every Jew in the kingdom. The order went out under the king’s seal.',
 'town|Hathach|gateMessage|gate|Ask Mordecai why he mourns|Esther sent you to find out why Mordecai wore sackcloth. He cannot enter the king’s gate dressed like this.',
 'palace|Esther|walk|scroll|Send word to fast for three days|Mordecai’s answer reached you. Perhaps you became queen for this very moment. Ask the Jews of Shushan to fast with you. You will go to the king, even if you die.');
episode('5-8','start','Nehemiah 4:7–20; 6:1–16',
 'town|Lookout|climb|tower|Watch for enemies at the wall|Enemies planned to attack Jerusalem. The people prayed and set a watch day and night.',
 'town|Trumpeter|rally|horn|Call the families to the threatened place|Some worked and others guarded them. Nehemiah told the families to assemble when they heard the trumpet.');
episode('6-1','town','Luke 2:15–20',
 'night|Shepherd|seek|manger|Find the child lying in a manger|The shepherds found Mary and Joseph and the baby, just as the angel had said.',
 'night|Shepherd|run|family|Tell what you heard|The people marveled. Mary kept these things in her heart. The shepherds returned praising God.');
episode('6-7','court','Matthew 2:3–9',
 'palace|Scribe|seek|scroll|Find the prophecy about Bethlehem|Herod was disturbed by news of a king. The priests and scribes told him where the Christ would be born.',
 'palace|Wise man|walk|gate|Set out for Bethlehem|Herod asked for a report about the child. The star went ahead of the travelers.');
episode('6-2','road','Matthew 2:14–23',
 'desert|Mary|egyptStay|tent|Stay in Egypt|Joseph took Jesus and Mary to Egypt. There they stayed until Herod died.',
 'night|Joseph|egyptReturn|tent|Listen in Egypt|After Herod died, an angel of the Lord appeared to Joseph in a dream in Egypt.',
 'hill|Joseph|galileeTurn|house|Turn toward Galilee|Joseph heard that Herod’s son Archelaus ruled Judea. Joseph was afraid to go there. God warned him in a dream.');
episode('6-4','whole',"Luke 5:1–11",
 "sea|Simon Peter|haul|boat|Pull in the empty net|They had worked all night. Not a single fish. Jesus taught the crowd from Simon’s boat.",
 "sea|Simon Peter|oars|boat|Row out into deep water|Jesus: Simon, go out into deep water. Let down your nets for a catch.",
 "sea|Simon Peter|castNet|fish|Let the net down|They put out the net, just as Jesus said. What would they find this time?",
 "sea|Simon Peter|beckon|boat|Signal the other boat|The nets began to tear! Simon’s partners James and John were in the other boat.",
 "sea|Simon Peter|trim|boat|Bring both boats to shore|Both boats began to sink. Simon Peter fell at Jesus’ knees.",
 "dawn|James|path|jesus|Leave the nets behind|They brought the boats ashore, left everything and followed Jesus.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('6-3','roof','Mark 2:3–12',
 'town|Friend|lift|bed|Lower the mat through the opening|Four people brought a man who could not walk. Jesus forgave his sins. The scribes questioned his authority.',
 'town|Healed man|carry|bed|Pick up your mat and walk home|Jesus commanded the man to rise. He stood up before everyone and walked out carrying his bed.');
episode('6-5','seat','John 6:8–13',
 'field|Andrew|walk|bread|Bring the boy’s lunch to Jesus|There were five barley loaves and two small fish. How could that feed so many?',
 'field|Disciple|carry|bread|Take the bread Jesus gives you|Jesus gave thanks and supplied the food. Everyone could eat as much as they wanted.');
episode('6-6','whole',"Matthew 14:22–33",
 "sea|Disciple|oars|boat|Push away from shore|Jesus sent the disciples ahead in the boat. He dismissed the crowd and went up the mountain alone to pray.",
 "sea|Disciple|trim|boat|Keep the boat steady|The wind was against them. Waves battered the boat far from the shore.",
 "sea|Disciple|watch|jesus|Look between the waves|Before dawn the disciples saw someone walking on the lake. Terrified, they thought it was a ghost.",
 "sea|Peter|reach|jesus|Speak as Peter|Peter answered Jesus from the boat.",
 "sea|Disciple|calm|boat|Listen as the wind stops|When Jesus and Peter climbed into the boat, the wind stopped.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('7-1','start','Luke 10:25–37 • A parable',
 'desert|Traveler|walk|rock|Look down the road|Jesus told of a traveler robbed, beaten and left half dead. A priest and a Levite passed him by.',
 'desert|Samaritan|run|bed|Cross the road to the wounded man|The Samaritan had compassion. He stopped to care for the man.');
episode('7-2','prepare','Luke 19:1–10',
 'town|Zacchaeus|divideGoods|scroll|Set aside half for the poor|Zacchaeus stood up and promised half his goods to the poor. Try it with eight sacks from our game.',
 'town|Zacchaeus|build|coin|Show fourfold repayment|Zacchaeus pledged four times what he had taken by fraud. Jesus came to seek and save the lost.');
episode('7-3','lamps',"Luke 22 • John 13",
 "palace|Peter|basin|bowl|Bring the basin to the table|Jesus took a towel and washed the disciples’ feet. Peter objected. Jesus told him that unless he washed him, Peter had no part with him.",
 "palace|Peter|pass|bread|Share the bread|Peter wanted to be washed. Jesus showed them how to serve one another. He gave thanks and broke bread, his body given for them.",
 "palace|Disciple|pass|cup|Pass the cup|Jesus spoke of the new covenant in his blood, poured out for them. He told them to remember him.",
 "palace|Disciple|hush|table|Listen around the table|One of them would betray him. They questioned one another. Judas went out into the night.",
 "night|Disciple|path|gate|Go out together|Jesus told them to love one another as he had loved them. They went out to the Mount of Olives.");
episode('7-4','whole','Matthew 26–27 • Luke 23 • John 19',
 'night|Disciple|walk|jesus|Keep watch in the garden|Jesus prayed. His disciples fell asleep. Judas came with an armed crowd and betrayed him.',
 'night|Disciple|hide|tree|Watch the arrest|Jesus stopped the sword and was taken away. His disciples fled.',
 'palace|Witness|walk|king|Hear Pilate’s decision|Pilate handed Jesus over to be crucified. Soldiers beat him and mocked him.',
 'street|Simon of Cyrene|cross|jesus|Shoulder the cross and follow Jesus|Jesus went out bearing his cross. Soldiers forced Simon of Cyrene to carry it behind him.',
 'calvary|Witness|climb|crosses|Go to the place called the Skull|They crucified Jesus between two criminals. He asked his Father to forgive them. Darkness came over the land.',
 'dark|Witness|rest|crosses|Stay and remember|Jesus said it was finished. He died on the cross for our sins. The earth shook.',
 'veil|Witness|walk|curtain|See what happened in the temple|The temple curtain tore in two from top to bottom.',
 'palace|Joseph of Arimathaea|walk|king|Ask Pilate for Jesus’ body|Pilate gave permission. Joseph and Nicodemus wrapped Jesus’ body with spices in linen.',
 'tomb|Joseph of Arimathaea|carry|linen|Take his body to the tomb|Jesus was buried in a new tomb cut out of rock. The women followed and saw where he was laid.',
 'tomb|Joseph of Arimathaea|seal|stone|Roll the stone across the tomb|The women went home, prepared spices and rested on the Sabbath. Remember this garden.');
episode('7-5','tell',"Luke 24:1–12",
 "town|Mary Magdalene|call|house|Tell the eleven what you saw|The women told the apostles what the messengers had said. Jesus was not in the tomb. He had risen!",
 "town|Peter|dash|gate|Run to the tomb|The apostles did not believe the women. Peter got up and ran to see.",
 "dawn|Peter|inspect|linen|Bend down and look inside|Peter saw the linen cloths by themselves. He went away wondering what had happened. Later, the disciples saw Jesus alive.");

episode('8-1','start','Acts 1:6–14; 2:1–12',
 'hill|Disciple|walk|cloud|Look up as Jesus ascends|Jesus told his followers they would be witnesses. A cloud received him out of their sight.',
 'town|Visitor|signal|family|Listen for words you understand|At Pentecost the Holy Spirit filled the disciples. Visitors heard God’s mighty works in their own languages.');
episode('8-2','start','Acts 6:1–7',
 'town|Disciple|seek|scroll|Check the daily distribution|Some widows were being overlooked. The apostles called the disciples together to solve the problem.',
 'town|Stephen|walk|family|Come forward with the seven|The community chose seven men. The apostles prayed and laid hands on them.');
episode('8-3','catch','Acts 8:26–40',
 'desert|Philip|runAlongside|scroll|Run up to the reader|The Spirit sent Philip to this chariot. The man in charge of the Ethiopian queen’s treasure was going home after worshiping in Jerusalem.',
 'desert|Philip|tellGoodNews|scroll|Start with Isaiah’s words|The official invited Philip to sit beside him. He had a question about the man who suffered in silence.');
episode('8-4','start','Acts 9:1–9',
 'desert|Saul|damascusLight|gate|Take the letters toward Damascus|Saul had letters from the high priest. He meant to bind men and women who followed Jesus and take them to Jerusalem. (Retold)');
episode('8-5','start','Acts 12:1–11',
 'night|Rhoda|run|house|Reach Mary’s house|Herod killed James, John’s brother, with a sword. Peter was in prison. Many gathered to pray at the house of Mary, John Mark’s mother.');
episode('8-6','gather','Acts 16:25–34',
 'cave|Paul|callJailer|gate|Call to the jailer|The doors were open. Thinking the prisoners had fled, the jailer was about to take his life.',
 'cave|Jailer|rest|family|Ask how to be saved|Paul and Silas told him to believe in the Lord Jesus. They spoke the word of the Lord to his household.');
episode('8-7','friends','Acts 19:23–41',
 'town|Gaius|walk|gate|Find Aristarchus in the theater|The crowd had seized Paul’s two companions. For two hours people shouted. Many did not even know why they were there.',
 'town|Town clerk|signal|family|Quiet the crowd|The clerk told the crowd to take disputes to court and dismissed the assembly.');
episode('8-8','lighten','Acts 27:27–38',
 'sea|Sailor|lift|rock|Take soundings in the dark|The water grew shallower. Sailors dropped four anchors and longed for daylight.',
 'sea|Soldier|walk|boat|Cut the boat ropes|Paul warned that the sailors had to stay aboard. The soldiers let the small boat drift away.',
 'sea|Paul|carry|bread|Give thanks and share bread|Paul urged everyone to eat. All 276 would survive, even though the ship would break apart.');
episode('8-10','start','Revelation 1–3 • John’s vision',
 'night|John|seek|star|Turn toward the trumpet-like voice|On Patmos John saw seven golden lampstands and one like the Son of man among them.',
 'night|John|rest|scroll|Listen to the command to write|John fell as though dead. He was told not to fear. The lampstands represented seven churches.',
 'town|John|mark|scroll|Record the message for Ephesus|Ephesus had left its first love. Smyrna was called to be faithful even in suffering.');
episode('8-11','start','Revelation 4–5 • John’s vision',
 'palace|John|seek|scroll|Look for someone worthy|John wept. No one was found worthy to open the book sealed with seven seals.',
 'palace|John|walk|lamb|Turn to see the Lamb|An elder announced the Lion of Judah. John saw a Lamb standing as though slain. He took the book. Heaven worshiped him.');
episode('8-12','start','Revelation 6–7 • John’s vision',
 'dark|John|climb|rock|Watch as the seals open|Conquest, war, hunger and death came. Those killed for God’s word cried out for justice. The earth shook.',
 'night|John|seek|star|Look up after the shaking|Who could stand? John heard of God’s servants being sealed.',
 'garden|John|walk|family|Turn toward the sound|Then came a roar of praise. John looked and saw more people than anyone could count. Who were they?');
episode('8-13','look','Revelation 20:11–15 • John’s vision',
 'palace|John|walk|scroll|See the books opened|The dead stood before the great white throne and were judged. The book of life was opened.',
 'night|John|mark|scroll|Record the end of death|Death and hell were cast into the lake of fire. This is the second death. Those absent from the book of life were cast there too.');
episode('8-9','gate','Revelation 21–22 • John’s vision',
 'garden|John|run|gate|Follow the river through the open city|John saw the tree of life on both sides of the river. Its leaves were for the healing of the nations.',
 'garden|John|rest|tree|Look back at the tree of life|The way closed in Eden was open. There was no more curse. Jesus promised to come again.');


// A row is a scene, in controller order. Null means the witness was alone.
// Numbered group parts are game seats, not claims about names or group size.
const four=part=>[1,2,3,4].map(i=>part+' '+i);
const garden=['Adam','Eve'],ark=['Noah','Noah’s wife','Shem','Japheth'];
const family=['Israelite father','Israelite mother','Son','Daughter'];
const disciples=['Peter','James','John','Andrew'];
const friends=['Shadrach','Meshach','Abed-nego'];
const wise=['Wise man · Jade','Wise man · Ruby','Wise man · Indigo','Wise man · Gold'];
const women=['Mary Magdalene','Joanna','Mary, mother of James','Woman from Galilee'];
const companies={
 '1-1':[null,null,garden], '1-2':[garden], '1-3':[ark], '1-4':[ark],
 '1-5':[four('Brick maker'),four('Builder')],
 '2-1':[null], '2-2':[['Abraham’s servant','Traveler 1','Traveler 2','Traveler 3'],['Abraham’s servant','Rebekah','Traveler 1','Traveler 2']],
 '2-3':[null], '2-4':[['Isaac','Abraham']], '2-5':[null,null,['Joseph','Grain keeper 1','Grain keeper 2','Grain keeper 3']],
 '2-6':[['Judah','Benjamin','Reuben','Simeon'],['Judah','Benjamin','Reuben','Simeon'],['Judah','Benjamin','Joseph','Simeon']],
 '3-1':[['Moses’ sister','Pharaoh’s daughter','Attendant 1','Attendant 2'],['Moses’ sister','Pharaoh’s daughter','Attendant 1','Attendant 2'],['Moses’ sister','Pharaoh’s daughter','Moses’ mother','Attendant']],
 '3-2':[null], '3-3':[['Israelite elder','Mother','Son','Daughter'],family],
 '3-4':[['Israelite lookout','Moses','Aaron','Miriam'],['Israelite lookout','Moses','Aaron','Miriam']],
 '3-5':[family,family,['Moses','Elder 1','Elder 2','Elder 3']], '3-6':[['Moses','Aaron','Elder 1','Elder 2']],
 '3-7':[['Bezalel','Aholiab','Weaver','Craft worker']], '3-8':[['Rahab','Spy 1','Spy 2'],null],
 '3-9':[['Aaron','Moses'],four('Egyptian witness')],
 '4-1':[['Boaz','Ruth','Reaper 1','Reaper 2']], '4-2':[null,null,['Samuel','Eli']],
 '4-3':[['David','Israelite soldier 1','Israelite soldier 2','Israelite soldier 3'],null,four('Israelite soldier')],
 '4-4':[['David','Companion 1','Companion 2','Companion 3']],
 '4-5':[['Abigail','David','Servant','Companion']], '4-6':[four('Quarry worker'),four('Cedar worker')],
 '5-1':[['Widow','Elijah'],null,['Widow','Elijah','Son']], '5-2':[null,null],
 '5-3':[null], '5-4':[null], '5-5':[['Shadrach','Meshach','Abed-nego','Herald'],friends],
 '5-6':[null,null,null], '5-7':[four('Royal scribe'),['Hathach','Palace messenger','Attendant 1','Attendant 2'],['Esther','Hathach','Attendant 1','Attendant 2']],
 '5-8':[['Lookout','Nehemiah','Trumpeter','Builder']],
 '6-1':[['Shepherd 1','Mary','Joseph','Shepherd 2'],four('Shepherd')],
 '6-3':[four('Friend'),['Healed man','Friend 1','Friend 2','Friend 3']],
 '6-4':[['Simon Peter','Fisherman 1','Fisherman 2','Fisherman 3'],['Simon Peter','Fisherman 1','Fisherman 2','Fisherman 3'],['Simon Peter','Fisherman 1','Fisherman 2','Fisherman 3'],['Simon Peter','James','John','Fisherman']], '6-5':[['Andrew','Boy','Philip','Disciple'],['Andrew','Disciple 1','Philip','Disciple 2']],
 '6-6':[disciples,['Disciple 1','James','John','Andrew'],disciples], '6-7':[['Scribe',...wise.slice(0,3)],wise],
 '7-1':[null,null], '7-2':[['Zacchaeus','Neighbor 1','Neighbor 2','Neighbor 3']], '7-3':[disciples],
 '7-4':[['Peter','James','John'],four('Disciple'),four('Witness'),null,
   ['Mary Magdalene','Mary, mother of Jesus','Beloved disciple','Mary of Clopas'],
   ['Mary Magdalene','Mary, mother of Jesus','Beloved disciple','Mary of Clopas'],
   four('Witness'),null,['Joseph of Arimathaea','Nicodemus','Mary Magdalene','The other Mary'],
   ['Joseph of Arimathaea','Nicodemus','Mary Magdalene','The other Mary']],
 '7-5':[women], '8-1':[disciples,four('Visitor')],
 '8-2':[four('Disciple'),['Stephen','Philip','Prochorus','Nicanor']],
 '8-3':[['Philip','Ethiopian official']], '8-4':[['Saul','Companion 1','Companion 2','Companion 3']],
 '8-5':[['Rhoda','Mary','Believer 1','Believer 2']], '8-6':[['Paul','Silas','Jailer'],['Paul','Silas','Jailer']],
 '8-7':[['Gaius','Aristarchus'],['Town clerk','Gaius','Aristarchus']],
 '8-8':[['Sailor','Paul','Julius','Aristarchus'],['Soldier','Paul','Julius','Aristarchus'],['Sailor','Paul','Julius','Aristarchus']],
 '8-10':[null], '8-11':[null], '8-12':[null], '8-13':[null], '8-9':[null]
};
// Short encounters use the same camera, actors and accessibility controls as the chapter.
function encounters(id,passage,scenes,opening=false){
 const part={passage,steps:scenes.map(([place,roles,kind,object,action,text])=>({
   place,role:roles[0],roles,kind,object,action,text
 }))};
 if(opening)scripts[id].opening=part;
 else {scripts[id].passage=passage;scripts[id].steps.push(...part.steps);}
}
const witnesses=['Peter','John','Disciple 1','Disciple 2'];
encounters('7-5','Luke 24 • John 20–21',[
 ['tomb',['Mary Magdalene'],'voice','jesus','Turn at the sound of your name','John tells us Mary stood outside the tomb crying. She saw two angels where Jesus’ body had been.'],
 ['garden',['Mary Magdalene'],'path','house','Run to tell the disciples','Jesus sent Mary to His brothers. Take the news through the garden. The stepping stones are part of our game.'],
 ['town',['Mary Magdalene','Disciple 1','Disciple 2','Disciple 3'],'maryReports','house','Tell the disciples','Mary Magdalene found the disciples. Now she could tell them what she had seen and what Jesus had said.'],
 ['hill',['Cleopas','Traveling companion'],'emmaus','scroll','Walk with the stranger to Emmaus','Luke tells of two disciples that day. They hoped Jesus would redeem Israel. They did not recognize the traveler who joined them.'],
 ['town',['Cleopas','Traveling companion'],'supper','table','Invite Him in before dark','They urged Him to stay. At the table He took bread, blessed it, broke it and gave it to them.'],
 ['town',witnesses,'peace','fish','Gather behind the closed doors','The two hurried back to Jerusalem. Jesus stood among the disciples. They thought they saw a spirit. He showed His hands and feet and ate fish.'],
 ['town',['Thomas','Peter','John','Disciple'],'thomas','jesus','Listen to Jesus with Thomas','Thomas had been away and doubted the news. Eight days later Jesus came again and invited Thomas to examine His wounds.'],
 ['sea',['Peter','Disciple Jesus loved','Thomas','Nathanael'],'rightNet','boat','Cast on the right side of the boat','Later, seven disciples fished all night without a catch. At dawn a man on shore told them where to cast.'],
 ['field',witnesses,'breakfast','fish','Come to the charcoal fire','It was the Lord! Peter jumped into the water. The others brought the boat and net ashore. There were 153 large fish. The net had not torn. Jesus gave them bread and fish.'],
 ['field',['Peter'],'restorePeter','sheep','Walk with Jesus after breakfast','Peter had denied Jesus three times. Now Jesus asked him three times whether he loved Him.']
]);
encounters('2-6','Genesis 37 • 39–43',[
 ['hill',['Joseph'],'path','well','Find your brothers near Dothan','Years earlier, Jacob sent Joseph to check on his brothers. They hated him because their father favored him and because of his dreams.'],
 ['desert',['Reuben'],'pit','well','Return to the empty pit','Reuben had planned to rescue Joseph. His brothers stripped Joseph of his robe and threw him into a dry pit. While Reuben was away they sold Joseph for twenty pieces of silver.'],
 ['palace',['Joseph'],'years','gate','Follow Joseph’s years in Egypt','Traders took Joseph to Egypt. A false accusation put him in prison. Yet the LORD was with him.'],
 ['palace',['Judah','Brother 1','Brother 2','Brother 3'],'steward','grain','Return with Benjamin','The famine drove the brothers to Egypt. Joseph knew them. They did not know him. He kept Simeon until they brought their youngest brother, Benjamin. Judah promised to bring him home.']
],true);
scripts['2-6'].steps[0].text='After a feast Joseph secretly had his silver cup put in Benjamin’s sack. The steward caught up and searched the bags, oldest to youngest.';
scripts['2-6'].steps[2].kind='embrace';
scripts['2-6'].steps[2].text='Joseph could no longer hold back his tears. His brothers still thought he was an Egyptian ruler.';
scripts['2-6'].steps[2].roles=['Joseph','Benjamin','Judah','Reuben'];
scripts['4-3'].steps[2].kind='dash';
encounters('4-3','1 Samuel 17:55–58',[
 ['palace',['David','Abner'],'report','king','Answer Saul about your family','Abner brought David to Saul. The king asked whose son he was. David named his father, Jesse of Bethlehem.']
]);
scripts['4-3'].passage='1 Samuel 17:38–58';
scripts['5-5'].steps[1].text='At the sound of the music the people were to fall down. Three friends served the living God. What would they do when the music began?';
scripts['3-4'].steps[1].text='The LORD put the pillar of cloud between Israel and Egypt. Moses stretched out his hand. A strong east wind blew all night. The LORD opened dry ground between the waters.';

scripts['5-1'].intro='The rains stopped. The brook where ravens brought Elijah food dried up. The LORD sent him to a widow at Zarephath. (1 Kings 17:1–10)';
scripts['5-1'].steps=[
 {place:'town',role:'Widow',roles:['Widow','Elijah','Son'],kind:'provision',object:'bowl',action:'Make bread through the drought',text:'Day after day they ate. The LORD had promised through Elijah that the flour and oil would last until the rain returned.'},
 {place:'town',role:'Elijah',roles:['Elijah','Widow'],kind:'upstairs',object:'bed',action:'Carry the child upstairs',text:'Later the widow’s son became ill and died. In her grief she asked Elijah whether he had come to remind her of her sin. Elijah took the boy in his arms.'},
 {place:'night',role:'Elijah',roles:['Elijah'],kind:'prayer',object:'bed',action:'Stay beside the child',text:'Elijah cried out to the LORD. Three times he stretched himself over the boy and asked that the boy’s life return.'},
 {place:'town',role:'Elijah',roles:['Elijah','Widow'],kind:'homecoming',object:'house',action:'Bring the living boy to his mother',text:'Elijah carried him downstairs. His mother saw her son alive. Now she knew that the word of the LORD was true.'}
];
scripts['2-1'].opening.steps[0].kind='path';
scripts['2-1'].opening.steps[0].roles=['Abram','Sarai','Lot','Traveler'];
scripts['2-1'].steps[0].text='Years later Abram still had no child. What could God give him if a servant would inherit his house? The LORD promised a son and brought Abram outside.';
scripts['2-1'].steps[0].kind='question';
scripts['8-6'].intro='In Philippi Paul and Silas were beaten and put in the inner prison. Their feet were locked in the stocks. At midnight the prisoners heard them singing.';
scripts['8-6'].steps[1].kind='witness';
scripts['8-6'].steps[1].text='The jailer called for a light. Trembling, he fell before Paul and Silas and brought them out.';
scripts['6-5'].steps[0].text='Andrew pointed out the boy’s five barley loaves and two fish. There were about five thousand men. How could this little lunch go around?';

const openings={
 '2-6':'Before Joseph ruled in Egypt, his brothers had betrayed him. Go back to the day he disappeared.',
 '5-5':'The king summoned his officials to the plain of Dura. A towering image of gold stood before them.',
 '2-3':'Esau wanted Jacob dead. His mother sent him away. What would happen when night fell on the open road?',
 '3-1':'Pharaoh ordered every newborn Hebrew boy thrown into the Nile. One mother had hidden her son for three months. Now she could hide him no longer.',
 '4-2':'Samuel served at Shiloh. Eli’s sons had done terrible things. A message from the LORD was rare in those days.',
 '5-6':'Officials looking for a charge against Daniel could find no corruption. They knew one thing he would never give up.',
 '6-4':'The fishermen were washing their nets. A crowd pressed closer to hear Jesus. He stepped into Simon’s boat.',
 '6-6':'The crowd had eaten. Jesus sent His disciples ahead in the boat and went up the mountain alone to pray.',
 '7-2':'The chief tax collector wanted to see Jesus. The crowd stood in his way, and Zacchaeus was short. Could he find a way up?',
 '7-3':'Passover was near. Jesus sent Peter and John into the city to prepare the meal. How would they find the right room?',
 '8-12':'John saw the Lamb take the scroll. As the seals opened, John heard a voice like thunder.',
 '8-13':'John saw heaven open. A rider came into view. Climb to each lookout to see what happened next.',
 '7-5':'Jesus had died and been buried. The women rested on the Sabbath. At dawn they set out with spices for His body.'
};
for(const [id,intro] of Object.entries(openings))scripts[id].intro=intro;
// Interludes run at the exact 3D trigger. No extra save keys or collectible gates.
const sceneLine=(place,roles,kind,action,text,object='scroll')=>({place,roles,role:roles[0],kind,action,text,object});
const part=(passage,...steps)=>({passage,steps});
const familyNight=['Israelite father','Mother','Son','Daughter'];
const council=['David','Saul','Soldier 1','Soldier 2'];
const tableFriends=['Peter','John','Disciple 1','Disciple 2'];
const acts={
 '4-3':{armor:part('1 Samuel 17:20–40',
  sceneLine('hill',['David','Soldier 1','Soldier 2','Soldier 3'],'eliab','Stand up to your brother','David left the supplies with the keeper and greeted his brothers. He heard Goliath and asked about the challenge. His oldest brother Eliab was angry. (Retold)'),
  sceneLine('hill',council,'weighArmor','Try the king’s armor','Saul thought David too young. David remembered how the LORD saved him from a lion and a bear. Saul gave him his armor.'))}
};
const road=scripts['2-6'];
const returnWithBenjamin=road.opening.steps.pop();
road.opening.steps.splice(2,0,sceneLine('cave',['Joseph','Cupbearer','Baker'],'dreamCell','Hear two dreams in prison','In Egypt Joseph refused to sin with his master’s wife. She accused him falsely. In prison he noticed two sad men. Joseph said interpretations belong to God.'));
road.opening.steps[3].text='The cupbearer forgot Joseph for two full years. Then Pharaoh dreamed of cows and grain. No one could explain the dreams.';
road.opening.steps.push(sceneLine('palace',['Judah','Reuben','Brother 1','Brother 2'],'pledge','Go back to your father','Joseph recognized his brothers. They bowed to him without knowing him. He held Simeon and sent them home to bring Benjamin.'));
returnWithBenjamin.text='Now the brothers had come back to Egypt with Benjamin. Joseph’s steward led them to the house. They were afraid.';
road.steps.unshift(returnWithBenjamin);
road.steps[1].kind='searchSacks';
road.steps[2].kind='substitute';
road.steps[2].text='Joseph said only the one with the cup must stay as his slave. Once the brothers had left Joseph behind. What would Judah do now?';
road.passage='Genesis 43–45';
scripts['4-3'].steps.shift();
scripts['4-3'].steps[1].roles=four('Israelite soldier');
road.steps[1].roles=['Judah','Benjamin','Reuben','Simeon'];
road.steps[2].roles=['Judah','Benjamin','Reuben','Simeon'];
scripts['4-3'].passage='1 Samuel 17:40–58';
scripts['5-6'].steps[1].roles=['Daniel','Darius','Reader 1','Reader 2'];
scripts['5-6'].steps[3].roles=['Darius','Daniel'];
scripts['5-6'].steps[4].roles=['Darius','Daniel'];
scripts['5-6'].steps[3].text='Darius could not eat or sleep. All night the entrance was sealed. What was happening below?';
scripts['5-6'].steps[4].text='At dawn Darius hurried to the den. In anguish he called down. Had the living God been able to rescue Daniel?';
scripts['5-6'].steps[5].roles=['Daniel','Royal attendant 1','Royal attendant 2','Royal attendant 3'];
scripts['5-6'].steps[5].closing='Darius had the accusers and their families thrown to the lions. They died. He commanded reverence for Daniel’s God.';
scripts['5-6'].steps[5].text='Daniel was lifted out without a wound. He trusted God. '+scripts['5-6'].steps[5].closing;
scripts['3-3'].intro='The LORD warned Moses. At midnight Egypt’s firstborn would die. He told Israel how to keep the Passover. (Exodus 11–12)';
scripts['3-3'].steps=[
 sceneLine('night',familyNight,'hyssop','Mark the doorway','Each household killed a Passover lamb. Moses told the elders to dip hyssop in the blood. No one was to go outside until morning.'),
 sceneLine('night',familyNight,'midnight','Stay together inside','They ate roast lamb with bitter herbs and bread made without yeast. Sandals on, staffs ready. Then midnight came.'),
 sceneLine('dawn',familyNight,'carry','Leave with the dough','Pharaoh summoned Moses and Aaron that night. Israel must go! The people wrapped their dough in cloth before it could rise.','bread'),
 sceneLine('town',['Daughter','Mother','Son','Father'],'passoverQuestion','Ask about the Passover','Imagine a future Passover. Moses told Israel how to answer when their children asked about this meal. (Exodus 12:25–27)')
];
const supper=scripts['7-3'].steps;
supper[0].text='During supper Jesus laid aside His outer clothes and took a towel. The teacher was doing a servant’s work.';
supper.splice(1,0,sceneLine('palace',tableFriends,'wash','Listen to Peter','When Jesus came to Peter, Peter objected. Would he let his Lord wash his feet?'));
supper[2].text='Jesus showed His friends how to serve each other. He thanked God, broke bread and gave it to them. His body would be given for them.';
supper[4]=sceneLine('palace',tableFriends,'betrayal','Find out who will betray Jesus','Jesus was troubled. One of them would betray Him. The disciples looked at one another. Peter signaled to the disciple beside Jesus.');
supper[5].text='Jesus commanded them to love each other as He loved them. After singing a hymn they went out to the Mount of Olives.';


// A second child can take the receiving end of a pass, or set up the next stop.
const restKinds=['echo','third','toEli','call','listenFor','hush'];
for(const step of scripts['4-2'].steps)if(restKinds.includes(step.kind))step.roles=['Samuel','Eli'];
for(const step of scripts['7-3'].steps)step.roles=step.kind==='betrayal'?['Peter','Beloved disciple','Disciple 1','Disciple 2']:tableFriends;
scripts['4-2'].steps[1]=sceneLine('night',['Samuel','Eli'],'answerEli','Run across to Eli','Samuel thought Eli needed him. He ran to the old priest.');
scripts['4-2'].steps[3]=sceneLine('night',['Samuel','Eli'],'understand','Listen for the third call','Again Samuel heard his name. This time Eli understood who was calling.');
scripts['4-2'].steps[4].text='The LORD called Samuel twice by name. Samuel listened. God would judge Eli’s house. Eli knew his sons were doing evil and had not stopped them.';
scripts['7-5'].steps.find(s=>s.kind==='peace').text='The travelers hurried back to Jerusalem. Behind closed doors Jesus stood among the disciples. They were terrified. Was this a spirit?';
scripts['7-5'].steps.find(s=>s.kind==='thomas').text='Thomas had missed that meeting. He would not believe without seeing Jesus’ wounds. Eight days later the doors were shut again.';


// Playable links between chapters share the destination's permanent map ID.
function link(id,title,passage,...steps){
  acts[id]??={};
  acts[id].before={...part(passage,...steps),title};
}
const onlookers=four('Witness'),watch=four('Israelite'),townsfolk=four('Neighbor');
link('1-3','Two brothers','Genesis 4:1–16 • 6:5–9',
 sceneLine('field',['Abel'],'offerings','Meet the brothers','Outside Eden, Cain worked the soil. Abel kept sheep. Both brought offerings to the LORD.'),
 sceneLine('dawn',onlookers,'emptyField','Listen in the empty field','God warned Cain about the sin waiting at his door. Cain went out into the field with Abel and killed his brother.'));
link('2-5','Until daybreak','Genesis 32:6–32 • 33:1–4',
 sceneLine('river',['Jacob','Leah','Rachel','Son'],'ford','Bring the family across','Years after Bethel, Jacob was going home. Esau was coming with four hundred men. Jacob prayed and sent his family and goods across the Jabbok.','tent'),
 sceneLine('night',['Jacob'],'wrestle','Stay until sunrise','Jacob was alone. A man wrestled with him until dawn. The man touched Jacob’s hip and put it out of joint.'),
 sceneLine('dawn',['Jacob','Esau'],'brothers','Limp toward Esau','Jacob called the place Peniel. He had seen God face to face and lived. Now he saw Esau coming.'));
link('4-1','Torches in the night','Judges 7 • Ruth 1',
 sceneLine('river',['Gideon','Soldier 1','Soldier 2','Soldier 3'],'springCamp','Watch at the spring','During the judges’ time Midian oppressed Israel. God said Gideon had too many soldiers. Israel might boast that it saved itself.'),
 sceneLine('night',['Gideon','Soldier 1','Soldier 2','Soldier 3'],'torches','Watch Gideon’s signal','God encouraged Gideon through a dream he overheard in the enemy camp. Three companies surrounded the camp with trumpets and torches hidden in jars.'),
 sceneLine('field',['Ruth','Naomi','Orpah'],'loyal','Walk beside Naomi','Another story from the days of the judges. Famine took Naomi’s family to Moab. Her husband and both sons died. She urged her daughters-in-law to go home.'));
link('5-2','Fire on Carmel','1 Kings 18:17–46 • 19:1–3',
 sceneLine('hill',['Elijah','Israelite 1','Israelite 2','Israelite 3'],'altar','Repair the ruined altar','Would Israel follow the LORD or Baal? The prophets of Baal called all day. No one answered. Elijah called the people near.'),
 sceneLine('hill',watch,'rain','Watch the mountain','Elijah asked the LORD to show who was God and turn the people’s hearts back. The people watched.'),
 sceneLine('palace',['Elijah','Servant','Witness 1','Witness 2'],'jezebelThreat','Hear the messenger','Ahab told Jezebel what Elijah had done. She sent a messenger to Elijah.'));
link('6-4','The Jordan and the wilderness','Matthew 3:13–4:11',
 sceneLine('river',['John the Baptist'],'baptism','Meet Jesus at the Jordan','Jesus came from Galilee to be baptized. John objected. Jesus told him this was right to fulfill all righteousness.'),
 sceneLine('desert',onlookers,'scripture','Match each test to Scripture','The Spirit led Jesus into the wilderness. After forty days of fasting He was hungry. The devil tempted Him. Which truth answers each temptation? Move beside the rock, tower or crown to read a choice.'));
scripts['7-6']={when:'village',title:'Come Out, Lazarus',...part('John 11:17–53',
 sceneLine('town',['Martha','Mary'],'sisters','Meet Jesus outside Bethany','Mary and Martha sent word that Lazarus was ill. Jesus stayed two more days. When He arrived, Lazarus had been in the tomb four days.'),
 sceneLine('tomb',['Mary','Martha','Neighbor 1','Neighbor 2'],'weep','Take Jesus to the tomb','Mary fell at Jesus’ feet. She and the others were weeping. Jesus was deeply moved.'),
 sceneLine('tomb',townsfolk,'unbind','Watch the doorway','Jesus thanked His Father so the crowd might believe the Father had sent Him. The people watched the tomb.'))};
link('7-3','The King comes to Jerusalem','Luke 19:28–44 • John 12:12–16',
 sceneLine('town',['Disciple 1','Disciple 2'],'colt','Bring the young donkey','On the way up to Jerusalem Jesus sent two disciples to find a colt no one had ridden.'),
 sceneLine('hill',four('Follower'),'palms','Welcome the King','Jesus rode toward Jerusalem. People spread cloaks on the road. The crowd went out with palm branches, praising the King.'));
acts['8-4']={sight:part('Acts 9:9–25',
 sceneLine('town',['Ananias','Saul'],'straight','Listen to the Lord','For three days Saul could not see. He ate and drank nothing. In Damascus the Lord called a disciple named Ananias in a vision. (Retold)'),
 sceneLine('town',['Saul','Disciple 1','Disciple 2','Disciple 3'],'synagogue','Speak in the synagogues','Saul ate and regained his strength. He stayed with the disciples in Damascus. The people who heard him were amazed. (Retold)')),
 jerusalem:part('Acts 9:26–31',
 sceneLine('town',['Barnabas','Saul','Disciple 1','Disciple 2'],'vouch','Stand beside Saul','Later, in Jerusalem, Saul tried to join the disciples. They were afraid. They did not believe he really was a disciple.'))};
acts['8-5']={chains:part('Acts 12:5–11',
 sceneLine('night',['Peter'],'chains','Get up and follow','Peter slept between two soldiers, bound with two chains. The church prayed earnestly. Suddenly a light filled the cell. An angel woke Peter.'))};
acts['8-5'].courtyard=part('Acts 12:11–19',
 sceneLine('night',['Rhoda','Peter','Mary','Believer'],'voiceAtGate','Run to the gate','Peter knocked. Rhoda, a servant, ran to answer. Listen for his voice. (Dialogue retold)'),
 sceneLine('night',['Peter','Rhoda','Mary','Believer'],'quietHand','Tell the church','They were astonished. Peter motioned with his hand for everyone to be quiet. (Retold)'));
acts['4-1'].gate=part('Ruth 3–4',sceneLine('town',['Boaz','Elder 1','Elder 2','Elder 3'],'redeem','Meet the elders at the gate','Ruth asked Boaz to act as her family’s redeemer. He promised to settle it, but another relative had the first right.'));


// Save IDs stay fixed. Only a witness acts when Scripture describes a miracle.
const readers=['John','Reader 1','Reader 2','Reader 3'];
const vision=['Isaiah','Reader 1','Reader 2','Reader 3'];
const insertPart=(id,key,passage,...steps)=>{(acts[id]??={})[key]=part(passage,...steps);};
Object.assign(scripts['8-1'],{intro:'The risen Jesus told his friends to wait in Jerusalem. How would they tell the world what they had seen?'});
scripts['4-5'].intro='Play Abigail and her servants. The obstacles are for our game. Hurry down the hill before David and his men arrive!';
scripts['5-8'].intro='The gates of Jerusalem had burned. Nehemiah had permission from the king to rebuild. He wanted to see the damage for himself.';
scripts['8-9'].intro='Follow the river through the open city. The story that began in a garden is about to come full circle.';
const bush=scripts['3-2'];
bush.passage='Exodus 3–4';

bush.steps.push(
 sceneLine('hill',['Moses','Reader 1','Reader 2','Reader 3'],'signs','Face the serpent','Moses feared that Israel would not believe the LORD had appeared to him. God asked what he held in his hand. A staff!'),
 sceneLine('hill',['Moses','Aaron'],'brother','Meet on the mountain','Moses set out for Egypt. The LORD told Aaron to meet Moses in the wilderness. (Exodus 4:18–27)'),
 sceneLine('town',['Aaron','Moses','Elder 1','Elder 2'],'eldersOfIsrael','Speak as Aaron','The brothers gathered the elders of Israel. Aaron spoke the words the LORD had given to Moses. (Exodus 4:28–31, retold)'));
scripts['8-1'].steps.splice(1,1,
 sceneLine('town',['Peter','John','James','Andrew'],'windRoom','Listen in the house','They waited in Jerusalem as Jesus commanded. At Pentecost a sound like a mighty wind filled the house.'),
 sceneLine('town',['Visitor from Egypt','Visitor from Rome','Visitor from Crete','Visitor from Arabia'],'tongues','Hear the witnesses','A crowd came running. How could these Galileans speak the languages of so many homes?'));
scripts['8-1'].passage='Acts 1–2';
insertPart('8-1','sermon','Acts 2:14–47',
 sceneLine('town',['Peter','John','James','Andrew'],'sermon','Stand with the eleven','Some mocked the speakers. Peter stood with the eleven. This was what the prophet Joel had foretold.'),
 sceneLine('town',['Listener','Peter','Listener from Crete','Listener from Arabia'],'askPeter','Go up to Peter','The people were cut to the heart. They turned to Peter and the other apostles.'),
 sceneLine('river',four('Listener'),'hearts','Answer the good news','Those who accepted the message were baptized. What had Peter told them?'));
scripts['5-4'].steps=[
 sceneLine('palace',vision,'threshold','Hear the voices','In the year King Uzziah died, Isaiah saw the Lord on a high throne. The train of his robe filled the temple.'),
 sceneLine('palace',vision,'coal','Listen to the call','Isaiah feared he would die. His lips were unclean and so were the lips of his people.')];
scripts['5-4'].passage='Isaiah 6:1–13';
insertPart('4-6','dedication','1 Kings 8 • 2 Chronicles 5–6',
 sceneLine('palace',four('Priest'),'procession','Walk beside the poles','Solomon gathered Israel. The priests carried the ark of the covenant to its place beneath the wings of the cherubim.'),
 sceneLine('palace',['Trumpeter','Singer','Cymbal player','Harp player'],'oneSong','Play as one','The priests came out. The singers stood in linen. A hundred and twenty priests held trumpets.'),
 sceneLine('palace',['Solomon','Elder','Worshiper 1','Worshiper 2'],'prayerCourt','Pray before the assembly','Solomon blessed the people and knelt before them with his hands spread toward heaven.'));
scripts['8-9'].steps=[
 sceneLine('dawn',readers,'city','See the holy city','John saw a new heaven and a new earth. New Jerusalem came down from God, ready like a bride.'),
 sceneLine('garden',readers,'pearls','Look through the gates','There was no temple in the city. The Lord God Almighty and the Lamb are its temple.'),
 sceneLine('river',readers,'orchard','Trace the river','From the throne of God and of the Lamb flowed a river, bright as crystal. The tree of life grew on both sides.'),
 sceneLine('garden',readers,'gardenHome','Remember Eden','In Eden the way to the tree was guarded. Here the curse is gone. God’s servants will see his face.')];
// Conflict is experienced from the threatened side. Never earn points for harming anyone.
scripts['5-8'].steps.unshift(
 sceneLine('night',['Nehemiah','Companion 1','Companion 2','Companion 3'],'inspectWall','Inspect Jerusalem by night','Nehemiah took a few men out at night. He had told no one what God had put in his heart to do.'));
scripts['5-8'].passage='Nehemiah 2–4';
scripts['5-8'].steps[2].roles=['Trumpeter','Nehemiah','Guard','Builder'];
insertPart('5-8','letter','Nehemiah 6:1–16',
 sceneLine('town',['Nehemiah','Messenger','Guard','Builder'],'ono','Read the open letter','The gaps were closed. The doors were not yet in place. Sanballat and Geshem wanted Nehemiah to leave the wall.'));
link('3-3','Tell the elders','Exodus 12:21–28',
 sceneLine('town',['Moses','Aaron','Elder 1','Elder 2'],'eldersAtDusk','Call the elders','Moses called the elders of Israel. Each household was to choose its lamb and kill it for the Passover.'));
link('4-5','The refused meal','1 Samuel 25:2–22',
 sceneLine('field',['Messenger','Shepherd','Servant','Companion'],'refusal','Ask Nabal for provisions','David’s men had guarded Nabal’s shepherds in the wilderness. At sheep shearing David sent ten young men to ask for food.'),
 sceneLine('hill',['Servant','Abigail','Helper 1','Helper 2'],'warning','Take the warning to Abigail','David armed four hundred men. He planned to kill every male in Nabal’s household. A servant went straight to Abigail.'));
scripts['4-5'].steps=[
 sceneLine('hill',['Abigail','David','Servant','Soldier'],'intercept','Meet David below the ridge','As Abigail rode down under cover of the hill, David and his armed men were coming toward her.'),
 sceneLine('hill',['David','Abigail','Soldier 1','Soldier 2'],'mercy','Stop the march','Abigail asked David to remember the future the LORD had promised him. Would he want innocent blood on his conscience?'),
 sceneLine('night',['Abigail','Servant 1','Servant 2','Servant 3'],'nabalHome','Return to the house','Nabal was feasting like a king. He was very drunk. Abigail waited until morning to tell him what had happened.')];
insertPart('5-1','gate','1 Kings 17:10–14',
 sceneLine('town',['Widow','Elijah','Son','Neighbor'],'lastHandful','Meet at the gate','Elijah saw the widow gathering sticks. He asked for a little water. As she went to fetch it, he called after her. (Retold)'));
scripts['3-6'].opening=part('Exodus 19:3–9',
 sceneLine('desert',['Moses','Elder 1','Elder 2','Elder 3'],'eagleWings','Call the elders together','The LORD sent Moses to remind Israel how he carried them like an eagle carrying its young. Moses called the elders. (Retold)'));
insertPart('3-6','renewal','Exodus 20:18–21 • 24:12–18 • 32–34',
 sceneLine('night',['Moses','Israelite 1','Israelite 2','Israelite 3'],'standFar','Hear the frightened people','The people saw the flashes and smoke. They heard the thunder and trumpet. They drew back and stood far away. (Retold)'),

 sceneLine('hill',['Moses','Joshua'],'broken','Come down the mountain','God gave Moses two tablets. While Moses was away the people demanded gods. Aaron made a gold calf. The LORD told Moses. Moses pleaded for the people.'),
 sceneLine('hill',['Moses'],'tablets','Return with two new stones','Moses destroyed the idol. About three thousand men died by the swords of the Levites. Moses begged for forgiveness. The LORD also sent a plague.'));
insertPart('8-7','silver','Acts 19:23–32',
 sceneLine('town',['Witness 1','Witness 2','Witness 3','Witness 4'],'silver','Find the source of the uproar','Later, Demetrius gathered the craftsmen. They earned their living making silver shrines of Diana.'));
insertPart('8-7','keepOut','Acts 19:29–31',
 sceneLine('town',['Disciple','Paul','Disciple 2','Disciple 3'],'warnPaul','Meet Paul outside','Gaius and Aristarchus had been dragged into the theater. Paul wanted to go in to the crowd.'));
scripts['8-7'].steps=[
 sceneLine('town',['Gaius','Aristarchus'],'uproar','Stay together in the theater','The crowd seized Gaius and Aristarchus. The disciples would not let Paul enter. Most of the crowd did not know why they had gathered.'),
 sceneLine('town',['Town clerk','Gaius','Aristarchus'],'hearing','Quiet the assembly','For about two hours the crowd shouted praise to Diana. The town clerk finally got their attention.')];
scripts['8-12'].steps=[
 sceneLine('dark',readers,'riders','Watch the first four seals','Only the Lamb opened the seals. At each of the first four, John heard a living creature call out.'),
 sceneLine('night',readers,'justice','Hear the cry for justice','At the fifth seal John saw those killed for God’s word under the altar. How long before justice came?'),
 sceneLine('garden',readers,'palmsVision','Turn toward the voices','John heard the number sealed from the tribes of Israel. Then he saw a multitude too great to count.')];
// Short Scripture excerpts use quotation marks. The surrounding narration is paraphrase.
const exchanges={
 '3-9/0':['Pharaoh',0x245f77,'Moses and Aaron brought God’s order. “Let my people go” (Exodus 5:1).','Pharaoh answered, “Who is the LORD, that I should obey his voice to let Israel go?” He made Israel find straw for the same number of bricks.'],
 '5-5/0':['Nebuchadnezzar',0x842b36,'Nebuchadnezzar’s herald cried, “To you it is commanded, O people, nations, and languages” (Daniel 3:4).','When the music sounded, everyone had to bow to the image. Anyone who refused would be thrown into the burning furnace.'],
 '5-7/0':['Haman',0x70354e,'Haman told the king, “There is a certain people scattered abroad” (Esther 3:8). He wanted them destroyed.','The king gave Haman his ring. The decree ordered the killing of all Jews, young and old, women and children.'],
 '6-7/0':['Herod',0x522e76,'News of a newborn king troubled Herod. He asked the chief priests and scribes where the Christ would be born.','They pointed to Bethlehem in the words of the prophet.'],
 '6-7/1':['Herod',0x522e76,'Herod secretly asked when the star had appeared. He claimed he wanted to worship the child too.','He sent the visitors to Bethlehem to search for the child and report back. The star went ahead of them.']
};
const melodies={
 1:[0,1,2],2:[1,0,2],3:[0,0,2],4:[2,1,2],
 5:[2,0,1],6:[1,2,1],7:[0,2,1],8:[0,1,2]
};
const storyReaders=['Reader 1','Reader 2','Reader 3'];
for(const id of ['8-10','8-11','8-13']){
 for(const cue of scripts[id].steps)cue.roles=[cue.role,...storyReaders];
}
for(const id of ['3-2','5-3','2-3']){
 for(const cue of scripts[id].steps)if(!cue.roles&&cue.kind!=='pages')cue.roles=[cue.role,...storyReaders];
}

// Ten journeys. Save IDs and the historical outcome stay fixed. Choices test recall.
const telling=(name)=>[name,...storyReaders];
const chapter=(id,when,passage,intro,...steps)=>{scripts[id]={when,intro,...part(passage,...steps)};};
const household=['Mary','Joseph','Reader 1','Reader 2'];
link('6-1','A child promised','Luke 1:26–38 • Matthew 1:18–25 • Luke 2:1–7',
 sceneLine('town',telling('Mary'),'gabriel','Meet Gabriel in Nazareth','God sent Gabriel to Mary, a virgin pledged to Joseph. His greeting troubled her. Readers help only in our game.'),
 sceneLine('night',telling('Joseph'),'josephDream','Listen in the dream','Mary was expecting a child. Joseph planned to end the marriage agreement quietly. An angel of the Lord appeared to him in a dream.'),
 sceneLine('hill',household,'bethlehemRoad','Follow the road to Bethlehem','Caesar Augustus ordered a registration. Joseph belonged to David’s family. He went from Nazareth to David’s town with Mary.'),
 sceneLine('town',household,'guestRoom','Find the manger','Bethlehem was busy. While they were there, the time came for Mary to give birth.'));
scripts['6-1'].intro='Nearby, shepherds were watching their sheep at night. They did not yet know who had been born.';
insertPart('6-1','hillside','Luke 2:8–15',
 sceneLine('night',four('Shepherd'),'bethlehemWatch','Stand watch','An angel of the Lord appeared. The glory of the Lord shone around the shepherds. They were terrified.'));
scripts['6-1'].steps[0]=sceneLine('night',four('Shepherd'),'seeChild','Find the sign','The angel had given the shepherds a sign. Could they find the baby wrapped in cloths and lying in a manger?');
const passion=scripts['7-4'];
passion.steps.splice(2,0,
 sceneLine('night',telling('Peter'),'charcoal','Follow from a distance','They took Jesus to the high priest’s house. Peter followed at a distance. In the courtyard people had kindled a fire.'),
 sceneLine('night',telling('Peter'),'cockcrow','Remember Jesus’ warning','About an hour passed. Another man insisted Peter was with Jesus because he too was a Galilean.'));
companies['7-4'].splice(2,0,null,null);
scripts['3-9'].intro='The LORD sent Moses and Aaron to Pharaoh. Listen to his answer. On this road you will see nine plagues. The last comes at Passover.';
scripts['3-9'].steps.splice(1,0,sceneLine('river',four('Egyptian'),'nile','Search beside the Nile','Pharaoh refused to listen. Aaron lifted the rod in sight of Pharaoh and his servants. The LORD turned the water to blood.'));
scripts['3-9'].steps[2].text='The river teemed with frogs. They got into houses, beds and even the bread bowls. Reach the palace through the streets.';
insertPart('3-9','plea','Exodus 8:8–15',
 sceneLine('palace',['Moses','Aaron','Egyptian 1','Egyptian 2'],'frogCourt','Answer Pharaoh','Pharaoh: Pray to the LORD to take the frogs away. Then I will let the people go to sacrifice to the LORD.'),
 sceneLine('field',['Moses','Aaron','Egyptian 1','Egyptian 2'],'frogPrayer','Leave the palace together','Moses and Aaron went out from Pharaoh. Moses cried to the LORD about the frogs.'));
insertPart('3-9','fields','Exodus 8:16–9:12',
 sceneLine('desert',four('Witness'),'dust','Follow the magicians','The LORD told Moses to have Aaron strike the dust. Lice covered people and animals. The magicians tried to do the same.'),
 sceneLine('town',four('Witness'),'flies','Find the boundary','Swarms of flies ruined the land. The LORD set apart Goshen, where his people lived.'),
 sceneLine('field',four('Witness'),'herds','Check the report','A terrible disease killed Egyptian livestock in the fields. Pharaoh sent to find out what had happened to Israel’s animals.'),
 sceneLine('palace',four('Witness'),'boils','Listen in the court','Moses scattered ashes into the air before Pharaoh. Painful boils broke out on people and animals.'));
insertPart('5-5','answer','Daniel 3:8–23',
 sceneLine('palace',[...friends,'Witness'],'duraAnswer','Face the king','Men accused the three friends. Furious, Nebuchadnezzar summoned them. He offered one more chance to bow. We act out their shared answer together.'));
insertPart('3-9','locusts','Exodus 9:33–10:29',
 sceneLine('field',four('Witness'),'locustWind','Cross the ruined fields','As soon as the hail stopped, Pharaoh broke his promise. An east wind blew all day and all night.'),
 sceneLine('palace',['Moses','Aaron','Egyptian 1','Egyptian 2'],'locustPlea','Run to Pharaoh','Pharaoh hurriedly called for Moses and Aaron. In our game, jump the low swarms together on the way out.'),
 sceneLine('dark',four('Israelite'),'darkDays','Look toward the houses','Pharaoh still refused. Moses stretched his hand toward heaven. A darkness people could feel covered Egypt.'),
 sceneLine('palace',['Moses','Israelite 1','Israelite 2','Israelite 3'],'lastAudience','Face Pharaoh','Pharaoh called for Moses. The gate and the animals show his offer in our game.'));
chapter('8-14','start','Acts 6:8–7:50','Stephen was one of the seven. He did great signs among the people. Some opposed him but could not answer the wisdom the Spirit gave him.',
 sceneLine('town',telling('Stephen'),'council','Stand before the council','Men stirred up the people and seized Stephen. False witnesses accused him of speaking against the temple and the law.'),
 sceneLine('night',telling('Abraham'),'memoryStars','Leave your country','Stephen began with Abraham. God called him before there was a temple in Jerusalem.'),
 sceneLine('desert',telling('Joseph'),'memoryPit','Remember Joseph','Stephen told how Joseph’s brothers envied him and sold him into Egypt.'),
 sceneLine('hill',telling('Moses'),'memoryBush','Stop at holy ground','Stephen remembered Moses. A man his own people had rejected was the one God sent to rescue them.'));
insertPart('8-14','outside','Acts 7:51–8:4',
 sceneLine('palace',telling('Stephen'),'heavenOpen','Look up with Stephen','The council was furious. They ground their teeth at Stephen. Full of the Holy Spirit, he looked up.'),
 sceneLine('hill',four('Reader'),'lastPrayer','Listen outside the city','They covered their ears, rushed at Stephen and dragged him out of the city. The witnesses laid their coats at the feet of a young man named Saul.'),
 sceneLine('dawn',four('Believer'),'scatter','Carry the message onward','Devout men buried Stephen and mourned deeply. Saul attacked the church and dragged men and women to prison.'));
const fall=scripts['1-2'];
fall.intro='God gave the man a garden full of food. One tree was forbidden. Listen for the change in the serpent’s words.';
fall.steps.unshift(sceneLine('garden',['Eve','Adam','Reader 1','Reader 2'],'twist','Remember the command','God gave them permission to eat from the trees except the tree of the knowledge of good and evil. The serpent challenged God’s word.'),
 sceneLine('garden',['Eve','Adam','Reader 1','Reader 2'],'fallFruit','Watch what happened','The serpent denied that they would die. Eve saw that the fruit looked good and wanted wisdom.'));
fall.steps[2].text='Their eyes were opened. They knew they were naked and sewed fig leaves together. They heard the LORD God walking in the garden.';
fall.steps[3].text='God called to Adam. Adam blamed the woman. She said the serpent deceived her. Sin brought pain, hard labor and death. God made clothes for them.';
// Keep the family history in chronological order while retaining saved chapter IDs.
const jacobFamily=acts['2-5'].before;
jacobFamily.title='Jacob and his sons';
jacobFamily.passage='Genesis 32–33, 37, 39–40';
const [dothan,dryPit,prison]=road.opening.steps.splice(0,4);
dothan.text='Jacob loved his son Joseph more than his other sons. They hated Joseph for that and for his dreams. Jacob sent him to check on them.';
jacobFamily.steps.push(dothan,dryPit,prison);
scripts['2-5'].intro='Two years passed. Pharaoh woke from two troubling dreams. At last the cupbearer remembered Joseph in prison.';
road.opening.passage='Genesis 42–43';
road.intro='Famine reached Canaan. Jacob sent ten sons to Egypt for food. They bowed before the governor. They did not recognize their brother Joseph.';
const stars=scripts['2-1'];
stars.passage='Genesis 15, 17–18, 21:1–7';
stars.steps.push(sceneLine('camp',['Sarah','Abraham','Reader 1','Reader 2'],'tentDoor','Listen by the tent','God gave Abram and Sarai new names, Abraham and Sarah. Three visitors came in the heat of the day. Abraham hurried to offer them food.'),
 sceneLine('dawn',['Sarah','Abraham','Reader 1','Reader 2'],'isaacBorn','Hear Sarah’s laughter','At the very time God had promised, Sarah gave birth. Abraham was a hundred years old.'));
insertPart('2-4','ascent','Genesis 22:5–8',
 sceneLine('hill',['Isaac','Abraham'],'whereLamb','Walk with your father','The servants waited with the donkey. Isaac carried the wood. Abraham took the fire and a knife. They went on together. (Retold)'));
insertPart('2-2','drink','Genesis 24:15–21',
 sceneLine('desert',['Rebekah','Abraham’s servant','Young woman 1','Young woman 2'],'lowerPitcher','Draw water from the well','Before the servant finished praying, Rebekah came with her jar. He ran to meet her as she came up. (Retold)'));
insertPart('2-2','family','Genesis 24:22–33',
 sceneLine('desert',['Rebekah','Abraham’s servant','Young woman 1','Young woman 2'],'whoseDaughter','Tell the traveler about your family','The camels finished drinking. The servant took out a gold ring and two gold bracelets. (Retold)'));
insertPart('2-2','marriage','Genesis 24:33–67',
 sceneLine('town',['Rebekah','Laban','Mother','Abraham’s servant'],'willGo','Answer your family','Before eating, the servant told his story. Laban and Bethuel agreed. In the morning her brother and mother asked for a delay. The servant asked to leave. (Retold)'),
 sceneLine('desert',['Rebekah','Nurse','Young woman 1','Young woman 2'],'longRide','Ride across the hills','Her family blessed her. Rebekah, her nurse and the young women set out with the servant.'),
 sceneLine('dawn',['Rebekah','Servant','Isaac','Nurse'],'inField','Look across the field','Rebekah saw a man walking toward them. She got down from the camel and asked the servant who he was.'));
const spies=['Spy 1','Spy 2','Rahab','Reader'];
const walls=scripts['3-8'];
walls.passage='Joshua 2';
walls.intro='Before crossing the Jordan, Joshua sent two spies to Jericho. The king heard that they had come to Rahab’s house.';
walls.steps.unshift(sceneLine('night',spies,'flax','Hide on the roof','The king sent men to demand the spies. Rahab had hidden both men under stalks of flax on her roof.'),
 sceneLine('night',['Rahab','Spy 1','Spy 2','Reader'],'oath','Hear Rahab’s request','Before the spies went to sleep, Rahab came up to them. Jericho had heard how the LORD dried up the Red Sea. Everyone was afraid.'));
companies['3-8'].unshift(null,null);
insertPart('3-8','rescue','Joshua 6:20–25',
 sceneLine('town',spies,'redWindow','Find the marked house','The wall fell. Joshua sent the same two spies to keep their promise. Jericho was destroyed and its people killed. Rahab and her family were spared.'));
const roofFriends=scripts['6-3'];
roofFriends.steps[0]=sceneLine('town',four('Friend'),'stretcher','Lower the bed evenly','The doorway was packed. Four friends opened the roof over Jesus. Now they could let their friend down.');
roofFriends.steps.splice(1,0,sceneLine('town',four('Friend'),'forgiveRoof','Listen inside the house','Jesus forgave the man’s sins. Some scribes thought, “Only God can forgive sins!” Jesus knew their thoughts. (Mark 2, retold)'));
companies['6-3'].splice(1,0,null);
// Each landing opens its own memory. The last one leads directly back to the council.
const [callMemory,pitMemory,bushMemory]=scripts['8-14'].steps.splice(1);
insertPart('8-14','abraham','Acts 7:2–8',callMemory);
insertPart('8-14','joseph','Acts 7:9–16',pitMemory);
acts['8-14'].outside.steps.unshift(bushMemory);
acts['8-14'].outside.passage='Acts 7:17–8:4';
scripts['8-14'].passage='Acts 6:8–7:1';
stars.passage='Genesis 15:1–6';
insertPart('2-1','laughter','Genesis 17–18, 21:1–7',...stars.steps.splice(2));
passion.passage='Matthew 26–27 • Luke 22–23 • John 18–19';

// Each linked act returns to the chapter which opened it. Scripture fixes the outcome.
// Routes and team challenges illustrate it. The last player can finish any station alone.
const scene=(kind,place,roles,action,text)=>sceneLine(place,roles,kind,action,text);
const deckHands=['Sailor','Captain','Deckhand','Lookout'];
link('5-3','Down to Joppa','Jonah 1:1–6',
 scene('westbound','town',['Jonah','Captain','Deckhand','Lookout'],'Find a ship at Joppa','The LORD sent Jonah to speak against Nineveh’s wickedness. Jonah fled to Joppa instead. In our game, meet the captain there.'),
 scene('looseCargo','sea',deckHands,'Secure the deck','Jonah paid his fare and went aboard. The LORD sent a storm so violent the ship was about to break up. Jump the sliding crates in our game.'));
scripts['5-3'].intro='The sailors cried out to their gods. Below deck Jonah was fast asleep. The ship was breaking up.';
insertPart('5-3','deep','Jonah 1:7–2:10',
 scene('lots','sea',['Jonah','Captain','Sailor','Lookout'],'Answer the sailors','The lot fell on you. The sailors know you fled from the LORD. They ask what they should do to calm the sea.'),
 scene('soundingsFish','dark',four('Reader'),'Follow the fish into the deep','The sailors prayed, then threw Jonah into the sea. The storm stopped. They feared the LORD and offered a sacrifice. The LORD appointed a great fish to swallow Jonah.'),
 scene('fishPrayer','cave',telling('Jonah'),'Pray in the darkness','For three days and nights Jonah was inside the fish. He remembered sinking beneath the waves with weeds wrapped around his head.'));
insertPart('5-3','city','Jonah 3',
 scene('secondCall','river',telling('Jonah'),'Answer the second call','At the LORD’s command the fish put Jonah on dry land. The LORD sent him to Nineveh a second time.'));
scripts['5-3'].steps=[
 scene('hotHill','desert',telling('Jonah'),'Look down on Nineveh','Jonah was angry that God had spared the city. He knew God was gracious and merciful. He asked to die. The LORD asked if he was right to be angry.'),
 scene('wither','desert',telling('Jonah'),'Watch the sunrise','Jonah was delighted with the shade God had given him. At dawn God sent a worm that attacked the plant.'),
 scene('cityView','hill',telling('Jonah'),'Look again at the city','Jonah cared about a plant he had never grown. The LORD asked whether Jonah was right to be so angry about it. He said he was angry enough to die.')];
const missionaries=['Paul','Silas','Companion 1','Companion 2'];
link('8-6','Trouble in Philippi','Acts 16:16–24',
 scene('prayerRoad','town',missionaries,'Take the road to prayer','An enslaved girl followed Paul and his companions for many days. A spirit enabled her to tell fortunes. Her owners made money from it.'),
 scene('angryOwners','town',missionaries,'Face the magistrates','The girl’s owners had lost their income. They accused Paul and Silas of disturbing the city and teaching customs they said Romans could not accept.'));
insertPart('8-6','hymn','Acts 16:25–26',
 scene('midnightSong','cave',['Paul','Silas','Prisoner 1','Prisoner 2'],'Answer the song','Paul and Silas prayed and sang praises to God. The other prisoners listened. Join the song in our game. God sent the earthquake.'));
insertPart('8-6','morning','Acts 16:31–40',
 scene('householdWater','river',['Jailer','Paul','Silas','Household member'],'Stay with the household','Paul and Silas spoke the word of the Lord to everyone in the house. That same hour the jailer washed their wounds.'),
 scene('publicRelease','town',missionaries,'Stand before the officers','At daylight the magistrates sent orders to let Paul and Silas go quietly. Paul refused to be sent away in secret.'));
link('5-7','The record no one remembered','Esther 2:7–3:6',
 scene('queenCrown','palace',['Esther','Attendant 1','Attendant 2','Attendant 3'],'Enter the royal court','Mordecai had raised his orphaned cousin Esther. Taken into the king’s palace, she kept her Jewish identity secret as Mordecai had instructed.'),
 scene('gatePlot','night',['Mordecai','Esther','Reader 1','Reader 2'],'Listen at the gate','Mordecai heard that two of the king’s officers, Bigthan and Teresh, were plotting to kill the king. Pass the warning in our game.'),
 scene('bowOrder','town',['Mordecai','Reader 1','Reader 2','Reader 3'],'Watch the gate','The king promoted Haman. The royal servants at the gate were ordered to bow to him. Mordecai did not bow.'));
scripts['5-7'].intro='Haman planned to destroy all the Jews. Esther’s people were in danger, and the king still did not know she was Jewish.';
insertPart('5-7','honorRide','Esther 6',
 scene('forgottenRecord','palace',four('Royal reader'),'Find the entry from the gate','The records showed that Mordecai had saved the king. What honor had he received? Nothing. Haman arrived to ask for his death.'),
 scene('horseParade','town',['Mordecai','Witness 1','Witness 2','Witness 3'],'Follow the royal procession','Haman thought the king wanted to honor him. He proposed royal robes, the king’s horse and a public proclamation. The king told him to do it all for Mordecai!'));
link('3-4','Between the army and the sea','Exodus 14:5–20',
 scene('dustCloud','desert',four('Israelite'),'Look behind the camp','Pharaoh regretted letting Israel go. He set out with his army and six hundred chosen chariots, along with the other chariots of Egypt.'),
 scene('nightWatch','night',['Moses','Aaron','Miriam','Israelite'],'Listen beside the sea','The people cried to the LORD. They asked Moses why he had brought them out of Egypt to die in the wilderness.'));
scripts['3-4'].intro='The cloud stood between the camps. The Egyptians could not reach Israel that night.';
scripts['3-4'].steps[0]=scene('eastWind','night',four('Israelite'),'Stay together through the night','God told Israel to go forward. He told Moses to lift his rod and stretch out his hand. Watch the wind sweep across the water.');
scripts['3-4'].steps[1].text='Moses stretched out his hand. The LORD drove back the sea with a strong east wind all night. The ground beneath was dry.';
insertPart('3-4','shoreSong','Exodus 15:1–21',
 scene('timbrels','dawn',['Miriam','Singer 1','Singer 2','Singer 3'],'Answer Miriam’s song','Moses and Israel sang to the LORD. Miriam the prophetess took a timbrel. The women followed her with timbrels and dancing.'));
scripts['1-5'].intro='Everyone spoke the same language. On the plain of Shinar the people planned a city and a tower. They wanted a great name and feared being scattered.';
link('1-5','One language','Genesis 11:1–4',
 scene('brickKiln','town',four('Builder'),'Work the crane together','They baked bricks and used bitumen for mortar. In our game, work opposite ends of a crane. Watch the city rise.'));
scripts['1-5'].steps[0].text='They wanted the top of the tower to reach heaven. The LORD came down to see the city and the tower they were building.';
scripts['1-5'].steps.splice(1,1,
 scene('silentCrane','town',four('Builder'),'Watch the crane stop','The LORD confused their speech. Workers could no longer understand each other. They stopped building. The game keeps your controls the same.'),
 scene('pictureSigns','hill',four('Traveler'),'Follow pictures down','People in our game point to pictures to find a safe way down. The tower stays unfinished.'));
insertPart('1-5','scatterRoads','Genesis 11:8–9',scene('roadsApart','hill',four('Traveler'),'See the roads divide','The LORD scattered them across the earth. The place was called Babel because he confused their language there.'));
const shipCrew=['Paul','Sailor','Soldier','Passenger'];
scripts['8-8'].steps[1]=scene('driftingBoat','sea',shipCrew,'Watch the ropes','Some sailors lowered the little boat, pretending to put out anchors from the bow. They meant to escape. Paul warned the centurion and soldiers that the sailors must stay aboard.');
scripts['8-8'].steps[2]=scene('breadAtSea','sea',shipCrew,'Break bread','Fourteen days had passed. Paul urged the 276 aboard to eat. He told them none would lose a hair from their head.');
insertPart('8-8','malta','Acts 28:1–6',
 scene('islandFire','desert',['Paul','Islander 1','Islander 2','Islander 3'],'Warm up on Malta','The islanders welcomed everyone with a fire in the cold rain. A viper came out of the hot sticks and fastened on Paul’s hand.'));
scripts['8-8'].steps.splice(2,0,scene('crewWatch','sea',shipCrew,'Choose a lantern','Just for our game, take different posts to steady the crew. Stay by any lantern or tap Action. One player can finish.'));
insertPart('8-8','breakers','Acts 27:39–44',
 scene('centurion','sea',shipCrew,'Listen above the surf','The stern broke apart. The soldiers planned to kill the prisoners so none would swim away. The centurion wanted to save Paul.'),
 scene('surf','sea',['Swimmer','Passenger','Sailor','Soldier'],'Swim or cross on planks','The centurion ordered those who could swim to go first. The rest followed on boards or pieces of the ship. Try either way across in our game.'));
link('4-4','A warning in the field','1 Samuel 20:18–42 and 24:1–4',
 scene('warningArrows','field',['David','Jonathan','Boy','Game helper'],'Read Jonathan’s warning','Saul meant to kill David. Jonathan arranged a signal. If the arrow went beyond the boy, David must flee.'),
 scene('caveShadows','cave',['David','Companion 1','Companion 2','Companion 3'],'Cross in the shadows','Later, at En-gedi, Saul took three thousand chosen men to hunt David among the crags of the wild goats. In our game, hide from the patrol on your way to the cave.'));
const davidBand=['David','Companion 1','Companion 2','Companion 3'];
scripts['4-4'].steps=[scene('spareSaul','cave',davidBand,'Stand between the men and Saul','David had cut a corner from Saul’s robe. Even that troubled his conscience. His men thought this was his chance to kill Saul.')];
scripts['4-4'].intro='Saul was hunting David. Play David and his men. The patrol route is just for our game.';
insertPart('4-4','oath','1 Samuel 24:8–22',
 scene('robeProof','hill',davidBand,'Show the piece of cloth','David bowed with his face to the ground. Why did Saul believe that David meant him harm? David had held the chance to kill him.'),
 scene('familyOath','hill',davidBand,'Hear Saul’s request','Saul: “Thou art more righteous than I” (1 Samuel 24:17). David had repaid evil with good. Saul knew David would be king.'));
link('6-5','A question for Philip','John 6:1–9',
 scene('coinTest','field',['Philip','Andrew','Disciple 1','Disciple 2'],'Look at the hillside','Jesus saw a great crowd coming. He asked Philip where they could buy bread. He was testing Philip. He already knew what he would do.'));
scripts['6-5'].intro='Andrew knew of a boy with five barley loaves and two small fish. What was that among so many? Help everyone settle on the grass.';
scripts['6-5'].steps=[
 scene('littleLunch','field',['Boy','Andrew','Philip','Disciple'],'Bring the lunch','Play the boy Andrew found. John tells us what he had. Carrying it up to Jesus is our way to imagine the story.'),
 scene('fullHillside','field',['Andrew','Philip','Disciple 1','Disciple 2'],'Receive the food','Jesus gave the disciples bread and fish for the people seated on the grass. Everyone could have as much as they wanted.')];
insertPart('6-5','mountain','John 6:13–15',
 scene('aloneAbove','hill',four('Disciple'),'Look up the hill','The people saw the sign. They called Jesus the prophet who was to come. They were about to take him by force to make him king.'));
const daily=scripts['3-5'];
daily.intro='In the wilderness Israel complained to Moses and Aaron. They missed the bread and meat of Egypt. The LORD heard them.';
daily.opening=part('Exodus 16:2–16',
 scene('quailCamp','dawn',['Aaron','Moses','Israelite 1','Israelite 2'],'Call the people together','Moses told Aaron to gather the people before the LORD.'),
 scene('morningDew','desert',['Moses','Aaron','Israelite 1','Israelite 2'],'Show the people the bread','That morning there was dew all around the camp. What would they find beneath it?'));

daily.steps.splice(0,2,
 scene('dawnManna','desert',four('Israelite'),'Measure enough for each tent','Day by day they gathered as much as each person needed. In the heat of the sun the manna melted. Moses told them to keep none overnight.'),
 scene('spoiled','camp',four('Israelite'),'Open the covered dish','Some ignored Moses and kept food until morning. Look at what happened.'),
 scene('sixthDay','dawn',four('Israelite'),'Prepare for the seventh day','On the sixth day the leaders found everyone had gathered twice as much. This time Moses told them to keep what was left.'),
 scene('restDay','camp',four('Israelite'),'Look outside the tent','The seventh day was a Sabbath to the LORD. Some went out looking for manna. They found none.'),
 scene('thirst','hill',telling('Moses'),'Hear the people at Rephidim','At Rephidim there was no water. The people quarreled with Moses and feared that their families and livestock would die of thirst.'));
daily.steps.at(-1).roles=['Moses','Elder 1','Elder 2','Elder 3'];
daily.steps.at(-1).text='The LORD told Moses to take the elders and his rod to the rock at Horeb. Moses struck the rock in their sight. God gave them water.';
daily.passage='Exodus 16:19–30 and 17:1–16';
daily.steps.push(scene('handsAtSunset','hill',['Moses','Aaron','Hur','Joshua'],'Stand with Moses until sunset','At Rephidim Amalek attacked Israel. Joshua fought below while Moses, Aaron and Hur climbed the hill. Moses carried the staff of God.'));
const letters=[
 ['Ephesus','2:1–7','garden','firstLove','They had worked hard and resisted false teachers. Yet they had left their first love. Jesus called them to remember, repent and do their first works.'],
 ['Smyrna','2:8–11','cave','faithful','Jesus knew their suffering and poverty. Some would be put in prison. He told them to be faithful even to death.'],
 ['Pergamos','2:12–17','hill','whiteStone','They held fast to Jesus even when Antipas was killed. Yet some held to false teaching. Jesus called them to repent.'],
 ['Thyatira','2:18–29','town','holdFast','Their love, service and endurance had grown. Yet they allowed a teacher to lead people into sin. Jesus called them to turn back.'],
 ['Sardis','3:1–6','night','wake','They had a reputation for being alive. Jesus said they were dead. He told them to wake up and strengthen what remained.'],
 ['Philadelphia','3:7–13','palace','openDoor','With little strength they had kept the word of Jesus. He set an open door before them that no one could shut.'],
 ['Laodicea','3:14–22','town','knock','They thought they were rich and needed nothing. Jesus said they were poor, blind and naked. He urged them to repent.']
];
for(const [i,[city,ref,place,key,words]] of letters.entries()){
 insertPart('8-10','letter'+i,'Revelation '+ref,scene(key,place,telling('John'),'Picture the message',words));
 acts['8-10']['letter'+i].title=city+' · Picture challenge';
}
scripts['8-10'].steps[2].text='John was told to write what he saw to seven churches. Each game challenge pictures a message. Jesus alone gives the promises.';
scripts['8-10'].steps[2].action='Prepare to write';
// Longer side-view passages use the normal buffered jump and sibling boost.
// Failure never changes the biblical outcome. A missed landing leaves a lower way through.
function passageRun(style,place,roles,action,text,object){
 return {...sceneLine(place,roles,'path',action,text,object),routeStyle:style};
}
acts['5-3'].before.steps.splice(1,0,passageRun('port','sea',deckHands,'Cross the loading pier','An imagined route on the docks. Jump between the moorings as the ship puts out to sea.','boat'));
acts['8-6'].before.steps.splice(1,0,passageRun('market','town',missionaries,'Cross the marketplace','The girl’s owners seized Paul and Silas. Follow their route to the authorities. The market hurdles are part of our game.','gate'));
acts['5-7'].before.steps.splice(2,0,passageRun('archive','palace',four('Royal messenger'),'Take the report to the archive','Just for our game, carry a copy of the warning across the palace. The report was recorded in the king’s chronicles.','scroll'));
acts['3-4'].before.steps.splice(1,0,passageRun('camp','desert',four('Israelite'),'Hurry down to the camp','Israel saw the approaching army and cried out to the LORD. Follow the families through camp.','tent'));
scripts['1-5'].steps.push(passageRun('scaffold','town',four('Traveler'),'Descend the outer platforms','The tower is silent. In our game, follow the gold diamonds to the stairs. The safety lifts still work.','house'));

// Cross-chapter motifs use stable save IDs, never map display numbers.
insertPart('5-4','servant','Isaiah 53:5–8',
 scene('straying','hill',four('Scribe'),'Follow the line about the sheep','Isaiah described us as sheep going our own way. The LORD laid our sins on His servant. Our pictures illustrate the words.'),
 scene('silentLamb','dawn',four('Scribe'),'Read the next line','Isaiah pictured the suffering servant as a lamb led to slaughter. Though oppressed, he did not open his mouth.'));
insertPart('7-1','payment','Luke 10:34–35 • A parable',
 scene('twoDenarii','town',['Samaritan','Innkeeper','Helper 1','Helper 2'],'Meet the innkeeper','The Samaritan cared for the man at the inn. The next day he took out two denarii.'));
insertPart('7-1','mercyAnswer','Luke 10:36–37',
 scene('whichNeighbor','town',['Lawyer','Listener 1','Listener 2','Listener 3'],'Answer Jesus','Jesus asked which of the three was a neighbor to the man the robbers attacked.'));
scripts['8-3'].steps.splice(1,0,scene('whichScroll','desert',['Ethiopian official','Philip','Reader 1','Reader 2'],'Find the words from Isaiah','The official read aloud. He was led like a sheep to the slaughter. Like a lamb before its shearer, he was silent.'));
insertPart('8-3','water','Acts 8:36–40',
 scene('haltCart','river',['Ethiopian official','Philip','Reader 1','Reader 2'],'Stop the chariot','The official asked to be baptized. Philip answered that he could if he believed with all his heart.'),
 scene('riverJoy','river',['Ethiopian official','Witness 1','Witness 2','Witness 3'],'Go home rejoicing','The official ordered the chariot to stop. Both men went down into the water. Philip baptized him.'));
insertPart('3-7','curtain','Exodus 26:31–33 • 40:21–35',
 scene('hangVeil','town',four('Craftsperson'),'Follow the pattern','The curtain was blue, purple and scarlet, with fine twisted linen. Our game pictures the work. Moses hung the curtain as God commanded.'),
 scene('filledTent','desert',four('Israelite'),'Watch from the camp','Moses finished the work. A cloud covered the tent. The glory of the LORD filled it.'));
scripts['8-13'].intro='John saw many more visions, including judgments and the fall of Babylon. We now turn to Revelation 19. Watch the rider, the battle and the last rebellion.';
scripts['8-13'].steps[0]=scene('throne','night',telling('John'),'Witness the great white throne','Earth and sky fled from the presence of the One on the throne. The dead stood before Him, great and small.');
scripts['7-2'].steps[1]=scene('payBack','town',['Zacchaeus','Neighbor 1','Neighbor 2','Neighbor 3'],'Show what four times means','Zacchaeus promised to repay four times what he had taken by fraud. Our game uses one neighbor and one coin as an example.');
scripts['7-2'].steps.unshift(scene('jerichoWelcome','town',['Zacchaeus','Neighbor 1','Neighbor 2','Neighbor 3'],'Welcome Jesus with joy','Jesus had called him by name! Zacchaeus hurried down and welcomed Him joyfully. In our game, open the house for your guest.'));
scripts['7-6'].steps.splice(1,0,passageRun('olive','hill',['Mary','Neighbor 1','Neighbor 2','Neighbor 3'],'Hurry out to meet Jesus','Mary got up quickly. The mourners thought she was going to the tomb and followed her. In our game, cross the olive terraces.','tree'));
scripts['7-4'].steps.find(s=>s.action==='Hear Pilate’s decision').text='Jesus gave Pilate no answer to the accusations. Remember Isaiah’s silent lamb. Pilate handed Jesus over to be crucified. Soldiers mocked Him and beat Him.';
const letterPrompts=['Return to your first love','Be faithful through suffering','Hold to the truth','Hold fast until I come','Wake up and repent','Hold on to what you have','Listen for the knock'];
letterPrompts.forEach((t,i)=>acts['8-10']['letter'+i].steps[0].action=t);
const portraits={
  'Isaac':[0x1d4ed8,0xfde68a,0xb47950],'Abraham':[0x7c2d12,0xf5f5f4,0xa5623b],
  'Abram':[0x7c2d12,0xf5f5f4,0xa5623b],'Sarai':[0x1e40af,0xfde68a,0xa26442],
  'Ethiopian official':[0x6d28d9,0xfacc15,0x6b3f22],
  'Aaron':[0x436581,0xfed891,0xaa693d],
  'Elijah':[0x79452c,0x8a7250,0xa36540],'Widow':[0x6b3d7b,0xe7e5d3,0xb5794e],
  'Abigail':[0x0e7490,0xfde68a,0xb5794e],
  'Mary of Nazareth':[0x335d9d,0xddeaff,0xb5794e],
  'Saul of Tarsus':[0x7c2d12,0xe7e5e4,0xae7048],'Barnabas':[0x15803d,0xfde68a,0x9c6039],
  'Rebekah':[0xbe185d,0xfde68a,0xb5794e],'Abraham’s servant':[0x4d7c0f,0xf5f5f4,0xa86b42],
  'Rhoda':[0xbe185d,0xfde68a,0xb5794e],
  'Joseph of Nazareth':[0x8e5b31,0xcbd4ba,0xa86b42],
  'Peter':[0x37657f,0xe4ad53,0xa66945],'Joseph':[0x724785,0xffc663,0xad7149],
  'Moses':[0x88402a,0xebcb84,0x9a603e],'David':[0x3f774c,0xd59c4b,0xae7048],
  'Mary Magdalene':[0x814060,0xf1c9a0,0xac7048],'John':[0x2d7a70,0xecd193,0xab6a41],
  'Paul':[0x715196,0xe2bc80,0x925d42],'Philip':[0x246b75,0xf9d786,0xa4633d],
  'Martha':[0x93465b,0xffdf9c,0xa76a45],'Lazarus':[0x637a8b,0xffedbe,0xb5794e],
  'Zacchaeus':[0x7a1f4a,0xf3d36b,0xae7049],'Eli':[0x9e3a46,0xf4b868,0x9f6442],
  'Esther':[0x732e64,0xf3ce68,0xad7046],'Ruth':[0x417365,0xe5ae69,0x995a3e],'Boaz':[0x1e3a8a,0xf5f5f4,0xb5794e]
};
const quietKinds=new Set(['westbound','gabriel','prayerRoad','angryOwners','passoverQuestion','nabalHome','spareSaul','robeProof','holyGround','slowSpeech','weep','prayer','lastPrayer','heavenOpen','silentLamb','throne','riverJoy','vigil','midnight','filledTent','emptyField','coal','fishPrayer','familyOath','still','betrayal']);

function resurrectionMemory(name){
 const base=scripts['7-5'],steps=base.steps;
 const road=steps.findIndex(s=>s.kind==='emmaus'),lake=steps.findIndex(s=>s.kind==='rightNet');
 const bounds=new Map([['tomb',[0,road]],['emmaus',[road,lake]],['shore',[lake,steps.length]]]).get(name);
 if(!bounds||road<=0||lake<=road)return null;
 return {...base,title:'Bible journal',steps:steps.slice(...bounds).map((s,j)=>({...s,originalIndex:j+bounds[0]}))};
}
// A short epilogue or a change in the action, never a collectible prerequisite.
const addBeat=(id,kind,place,roles,action,text)=>scripts[id].steps.push(scene(kind,place,roles,action,text));
scripts['1-4'].steps[2].flight='last';
addBeat('1-4','openArk','hill',ark,'Wait for the command to leave','The land dried. God told Noah to come out with his family and bring out all the living creatures.');
acts['1-3'].before.steps.push(scene('generations','hill',onlookers,'Follow the generations','Many generations passed from Adam to Noah. The earth filled with violence. Noah walked with God.'));
acts['2-5'].before.steps.push(scene('cupRemember','palace',['Cupbearer','Attendant 1','Attendant 2','Attendant 3'],'Remember the prisoner','Two years later Pharaoh dreamed. The cupbearer finally remembered the young Hebrew who had explained his dream.'));
scripts['2-5'].intro='Joseph was brought from prison. He told Pharaoh that God would give the answer.';
insertPart('2-5','seasons','Genesis 41:46–55',
 scene('twoSeasons','desert',['Joseph','Grain keeper','Helper 1','Helper 2'],'See seven years pass','Joseph stored so much grain that he stopped counting. Watch the fields when the good years end.'));
insertPart('2-5','sale','Genesis 41:56–57',
 scene('buyGrain','town',['Joseph','Buyer','Traveler 1','Traveler 2'],'Meet the buyer','The famine spread. People from many lands came to Egypt to buy grain from Joseph.'));
scripts['3-2'].steps.splice(-2,0,scene('slowSpeech','hill',telling('Moses'),'Listen to the answer','Moses said he was slow of speech. The LORD asked who made the mouth and promised to teach him what to say.'));
acts['4-1'].before.steps[2].heading='Ruth and Naomi · Ruth 1';
acts['4-1'].before.steps[2].text='Another family in the days of the judges. Naomi lost her husband and both sons in Moab. She urged her daughters-in-law to go home. Ruth had a decision to make.';
acts['4-1'].gate.steps.unshift(scene('barleyHome','town',['Ruth','Naomi','Reader 1','Reader 2'],'Show Naomi the harvest','Ruth brought home the grain and food she had saved. Naomi asked where she had worked.'));
scripts['4-5'].steps.unshift(passageRun('ridgeRun','hill',['Abigail','Servant','Helper 1','Helper 2'],'Descend the ridge','The servants went ahead. David and his men were coming from the other side. Our hillside jumps picture Abigail’s haste.','rock'));
scripts['5-2'].intro='Elijah left his servant at Beersheba. He went a day’s journey into the wilderness alone. (1 Kings 19:3–4)';
insertPart('5-2','mantle','1 Kings 19:11–21',
 sceneLine('cave',['Elijah'],'caveVoice','Go to the cave entrance','The LORD was not in the fire. Then came a still small voice. Elijah wrapped his face in his mantle and stood at the cave entrance.'),
 sceneLine('field',['Elijah','Elisha','Plowman 1','Plowman 2'],'callElisha','Find Elisha plowing','Elijah found Elisha plowing with twelve pairs of oxen. Elisha was with the last pair.'));
for(const beat of scripts['6-2'].steps)beat.roles=beat.kind==='egyptStay'?['Mary','Joseph']:['Joseph','Mary'];
scripts['6-2'].opening=part('Matthew 2:13–14',
 scene('nightWarning','night',['Joseph'],'Hear the warning','After the wise men left, an angel of the Lord appeared to Joseph in a dream. (Retold)'));
scripts['6-2'].steps.unshift(passageRun('olive','night',['Joseph','Mary','Reader 1','Reader 2'],'Leave under cover of night','Joseph took the child and His mother in the night. Our path through the trees imagines their escape from Herod.','tent'));
scripts['6-1'].steps.splice(1,1);
addBeat('6-1','newsDoor','town',four('Shepherd'),'Tell a listener','The shepherds spread the message about the child. In our game, tell a household what sign you found.');
scripts['7-1'].steps[0].text='A man asked Jesus who his neighbor was. Jesus told about a traveler beaten and left half dead. A priest and a Levite each passed by on the other side.';
addBeat('8-2','missingName','town',four('Helper'),'Compare two lists','In our game one door is missing from the list. The Greek-speaking widows had been overlooked in the daily distribution.');
for(const [key,name] of [['abraham','Abraham'],['joseph','Joseph'],['outside','Moses']]){
 const cue=scene('councilReturn','palace',telling('Stephen'),'Speak to the council','In our game, open a picture scroll as Stephen tells the story of '+name+'.');
 cue.memory=key;
 acts['8-14'][key].steps.splice(1,0,cue);
}
scripts['8-11'].steps.splice(1,0,scene('johnWeeps','palace',telling('John'),'Wait with John','John wept because no one could open the scroll. One of the elders told him not to weep. The Lion of Judah had overcome.'));
quietKinds.add('wellPrayer');quietKinds.add('damascusLight');quietKinds.add('quietHand');quietKinds.add('egyptStay');quietKinds.add('standFar');quietKinds.add('thirdDay');quietKinds.add('johnWeeps');quietKinds.add('underTree');quietKinds.add('caveVoice');quietKinds.add('councilReturn');

function rolesFor(id,line,index,count){
 if(line.roles)return line.roles.slice(0,count);
 const rows=companies[id];
 if(line.kind==='pages')return [];
 if(id==='4-2')return index===6?['Samuel','Eli'].slice(0,count):['Samuel'];
 if(id==='5-6')return [line.role];
 if(id==='7-5'&&index>0)return ['Peter'];
 if(id==='3-1'){
   if(index===5)return ['Moses’ mother','Attendant'].slice(0,count);
   if(index===4)return ['Moses’ sister','Attendant'].slice(0,count);
   return index>=1?['Moses’ sister','Attendant 1','Attendant 2'].slice(0,count):[line.role];
 }
 if(id==='6-6'&&['watch','reach','calm'].includes(line.kind))return disciples.slice(0,count);
 const row=rows?.[Math.min(index,rows.length-1)];
 if(!row||line.kind==='spring'||line.kind==='listen')return [line.role];
 if(count===1)return [line.role==='Women from Galilee'?row[0]:line.role];
 const roles=row.slice(0,count);
 if(row.indexOf(line.role)>=count)roles[count-1]=line.role;
 return roles;
}
function costume(name,i){
 const female=/^Eve$|^Rhoda$|Rebekah|Widow|Abigail|Esther|sister|daughter|mother|Mary|Joanna|Woman|Rahab|Miriam|wife|Daughter|Mother|Ruth|Attendant|Martha|Naomi|Orpah|Leah|Rachel|Sarah|Sarai|Nurse|Young woman/.test(name);
 const child=['Boy','Son','Daughter'].includes(name);
 const signature=portraits[name==='Simon Peter'?'Peter':name];
 if(signature)return {name,robe:signature[0],scarf:signature[1],look:{witness:name,skin:signature[2],beard:!female,age:name==='Abram'||name==='Abraham'||name==='Moses'||name==='Elijah'||name==='Eli'?'elder':undefined}};
 return {name,robe:[0x2873b6,0x9e3a46,0x476a32,0x7e478f][i],scarf:[0xffe6b4,0xf4b868,0xa3dfd4,0xd8b9ef][i],
   look:{beard:!female&&!child,skin:[0xb5794e,0x9f6442,0xc18d61,0x854831][i],age:child?'child':undefined}};
}
function gardenCast(api){
 const lead=api.players().find(p=>p.storyName==='Adam');
 return api.storyCast(garden.map(costume),{allowSwap:true,assign(i,party){
   if(!party.includes(lead))return party[i];
   return i===0?lead:party.find(p=>p!==lead);
 },companion:(i,p)=>i===1?[p.pos.x+1.4,p.pos.z+.7]:null});
}

// A separate small stage keeps the world, checkpoint, timers and hero equipment intact.
function begin(S,api,Speech,Audio,done,script=scripts[S.level.id]){
 const T=api.THREE;
 const coarse=window.matchMedia?.('(pointer:coarse)');
 let age=0,index=-1,line,objective,kind,people,goal,prop,carried,props,stage,sky,ground,success=0,work=0,progress=0,step=0;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-11,11,6,-6,.1,100);
 scene.add(new T.HemisphereLight(0xfff7ed,0xf0b98c,1.02));
 const sun=new T.DirectionalLight(0xffecc3,1.08);sun.position.set(-7,11,6);scene.add(sun);
 const geometries=new Map(),paints=new Map(),cast=new Map();
 const gold=0xffcf58,wood=0x814329,white=0xfff4db,leaf=0x487752,black=0x261e29;
 function mesh(key,shape,c,x,y,z,parent=stage){
   if(!geometries.has(key))geometries.set(key,shape());
   if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geometries.get(key),paints.get(c));parent.add(m);m.position.set(x,y,z);return m;
 }
 const box=(x,y,z,w,h,d,c,p)=>{const m=mesh('box',()=>new T.BoxGeometry(1,1,1),c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const oval=(x,y,z,w,h,d,c,p)=>{const m=mesh('orb',()=>new T.SphereGeometry(1,12,9),c,x,y,z,p);m.scale.set(w,h,d);return m;};
 const post=(x,y,z,w,h,c,p)=>{const m=mesh('post',()=>new T.CylinderGeometry(1,1,1,16),c,x,y,z,p);m.scale.set(w,h,w);return m;};
 function group(x,y,z,p=stage){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
 function person(id,x,y,z,c,female=false,s=.97){
   const role=id.replace(/^play-/,'');
   const extra=/^(crowd|visitorarmy|doorway|guard)/.test(id);
   const variant=extra?Number(id.slice(-1))||0:0;
   const look=portraits[role]?costume(role,0):null;
   if(!cast.has(id))cast.set(id,api.storyPerson(look?.robe??c,look?.scarf??(extra?[0xf4e3c2,0xb7905d,0xcf9545,0xe7bc9b][variant%4]:white),s,
     {register:false,beard:!female&&(!extra||variant%3!==1),skin:extra?[0x8a5032,0xba8054,0xd69b67,0x9f6037][variant%4]:0xb5794e,
       age:extra&&variant===4?'elder':undefined,...look?.look}));
   const m=cast.get(id);stage.add(m);m.position.set(x,y,z);m.rotation.set(0,-.62,0);m.visible=true;return m;
 }
 function tree(x,z){
   post(x,1.4,z,.25,3,wood);
   for(let i=-1;i<=1;i++){box(x+i*.42,2.1,z,.24,1.7,.2,wood).rotation.z=-i*.63;
    dressSet(oval(x+i*1.04,3.6-Math.abs(i)*.63,z,1.47,1.16,1.3,i?leaf:0x739558),'foliage');}
 }
 function cross(p,x,y,s){
   dressSet(box(x,y+2*s,0,.29*s,4*s,.25*s,0x5d3425,p),'door');
   dressSet(box(x,y+2.97*s,0,2.5*s,.28*s,.28*s,0x72422b,p),'door');
 }
 const wildlife=[];
 function animal(p,type){
   if(api.animalMesh){
     const model=api.animalMesh(type==='ram'?'sheep':type);
     const scale=type==='lion'?1.03:type==='lamb'?1.25:type==='donkey'?1.13:1.28;
     model.scale.setScalar(scale);model.rotation.y=-1.24;p.add(model);
     const head=model.getObjectByName('head');
     if(type==='ram'&&head)for(const side of [-1,1]){
       const horn=mesh('curled-horn',()=>new T.TorusGeometry(.145,.049,7,14,5.25),0xb98448,side*.245,.07,.04,head);
       horn.rotation.y=side*1.36;
     }
     wildlife.push({model,head,legs:model.children.filter(m=>m.name==='leg'),last:null,phase:wildlife.length*1.73});
     return;
   }
   const c=type==='lion'?0xdf9b43:type==='donkey'?0xa98262:white;
   oval(0,.79,0,.81,.53,.45,c,p);
   for(let i of [-1,1])for(let j of [-1,1])post(.48*i,.32,j*.24,.09,.65,wood,p);
   if(type==='lion')oval(-.69,1.12,0,.6,.65,.52,wood,p);
   oval(-.86,1,0,.43,.39,.4,c,p);
   for(let j of [-1,1]){
     oval(-.91,1.12,j*.36,.085,.085,.07,black,p);
     oval(-.71,1.36,.22*j,.14,.17,.13,c,p);
     if(type==='ram')mesh('horn',()=>new T.TorusGeometry(.26,.075,7,14),0xaa804f,-.6,1.35,j*.34,p);
   }
   oval(-1.23,.93,0,.13,.09,.16,black,p);
 }
 function draw(type,x,y,z){
   const p=group(x,y,z);
   const b=(a,d,e,w,h,f,c)=>box(a,d,e,w,h,f,c,p),o=(a,d,e,w,h,f,c)=>oval(a,d,e,w,h,f,c,p);
   const rod=(x,y,z,w,h,c)=>post(x,y,z,w,h,c,p);
   switch(type){
    case 'tree':tree(x,z);break;
    case 'lion':case 'sheep':case 'lamb':case 'ram':animal(p,type);break;
    case 'giant':case 'captain':case 'king':case 'elder':case 'queen':case 'jesus':case 'family':{
     const king=type==='queen'||type==='king',big=type==='giant',s=big?2:1;
     const m=person(type,x,y,z,type==='jesus'?white:king?0x882f5a:big?0x484339:0x407d85,type==='queen',s);p.attach(m);
     if(type==='family')p.attach(person('woman',x+1,y,z-.4,0xad5642,true));
     if(king||big)rod(0,1.72*s,0,.39*s,.18*s,gold);
     if(big){
       o(0,3.38,.05,.73,.48,.7,0x926938);
       for(let i=0;i<4;i++)b(0,1.28+i*.28,.64,1.28,.23,.155,i%2?0x936431:0xac8342);
       o(-.86,1.52,.87,.68,.95,.18,0x805832);o(-.86,1.52,1.05,.49,.72,.08,0xba8d4b);
       o(-.86,1.52,1.14,.18,.21,.07,0x6d4829);
     }
     if(big||type==='captain'){rod(.82,1.67*s,0,.07,s*3.3,wood);o(.82,3.4*s,0,.2,.44,.17,0xa7b5b1);}
     break;}
    case 'staff':rod(0,1.4,0,.09,2.8,wood);o(0,2.83,0,.16,.18,.16,gold);break;
    case 'star':for(let i=0;i<4;i++)b(0,2,0,.19,1.9,.19,gold).rotation.z=i*Math.PI/4;break;
    case 'tent':{
     // Two sloped panels on a ridge pole, with an open shaded doorway.
     b(0,.85,-.76,3.04,1.7,.09,0x50372b);
     b(0,.04,.14,2.85,.08,1.84,0xa6774e);
     rod(0,1.41,-.62,.065,2.82,wood);
     for(const side of [-1,1]){
       b(side*.88,2.13,0,2.25,.13,2.25,0x844733).rotation.z=-side*.57;
       for(const z of [-.87,.73])b(side*.88,2.2,z,2.24,.045,.13,0xe4c48d).rotation.z=-side*.57;
       rod(side*1.64,.85,.89,.05,1.7,wood);
       b(side*1.15,.8,.86,.94,1.6,.1,0x996448);
       b(side*.71,.8,.94,.09,1.6,.05,0xf1ce94);
       b(side*2.03,.77,.88,.032,1.8,.032,0xe1bf87).rotation.z=side*.5;
     }
     break;}
    case 'tower':case 'gate':case 'window':case 'house':case 'store':{
     const h=type==='tower'?4.6:2.8;
     for(let i of [-1,1])b(i*1.28,h/2,0,.54,h,1.7,0xc5976d);
     b(0,h,0,3.2,.45,1.95,wood);
     if(type!=='gate')b(0,h/2,-.5,2.4,h,.65,0xe5c091);
     if(type==='house')for(let i of [-1,1])b(i*.89,h+.6,0,2.27,.17,2.6,0xb34f32).rotation.z=-i*.49;
     b(0,h/2,.01,1.4,1.5,.14,black);break;}
    case 'crosses':for(let i=-1;i<=1;i++)cross(p,i*3,0,i?.83:1.18);break;
    case 'curtain':b(0,3.9,0,5,.28,.3,gold);for(let i of [-1,1]){const side=group(i*.03,3.74,0,p);for(let j=0;j<8;j++)box(i*(.14+j*.28),-1.9,0,.3,3.8,.35,j%2?0x862449:0xb43859,side);}break;
    case 'stone':o(0,1.25,0,1.26,1.27,.43,0xa88361);o(0,1.22,.32,1.05,1.05,.17,0xd2ac80);break;
    case 'rock':o(0,.45,0,1.2,.75,.85,0x958373);break;
    case 'cloud':for(let i=-1;i<=1;i++)o(i,2.5-i*i*.4,0,1.2,.92,.74,white);break;
    case 'bush':case 'reeds':case 'grain':for(let i=-4;i<=4;i++){
      b(i*.18,.64,0,.07,1.42,.08,leaf).rotation.z=-i*.11;
      o(i*.23,1.34-i*i*.025,0,.18,type==='bush'?.9:.38,.23,type==='bush'?(i%2?0xff5618:gold):type==='reeds'?leaf:gold);
    }break;
    case 'boat':b(0,.45,0,3,.65,1.45,wood);rod(0,1.8,0,.08,3.6,wood);b(.76,2.38,0,1.46,1.72,.12,white);break;
    case 'dove':case 'fish':o(0,.83,0,.68,.31,.35,type==='dove'?white:0x54a8bf);o(.44,.91,.23,.065,.073,.06,black);o(-.62,.83,0,.29,.4,.08,type==='dove'?white:0x3195a5);
     if(type==='dove'){o(.5,1.08,0,.27,.28,.27,white);o(.78,1.08,0,.17,.06,.08,gold);for(let i of [-1,1])o(0,1.13,i*.31,.45,.19,.55,white).rotation.x=-i*.77;}break;
    case 'cup':case 'bowl':case 'well':rod(0,.5,0,.75,1,type==='well'?0xab8263:gold);rod(0,1,0,.6,.08,0x4082a6);break;
    case 'wood':for(let i=-1;i<=1;i++)rod(0,.37,i*.31,.17,2.1,wood).rotation.z=Math.PI/2;break;
    case 'armor':case 'shield':case 'coin':o(0,.77,0,.7,.75,.13,gold);o(0,.77,.09,.5,.55,.09,type==='coin'?0xf3ad32:0x60788a);break;
    case 'horn':for(let i=0;i<8;i++)o(i*.19-.65,.75+i*i*.017,0,.19+i*.016,.12+i*.035,.1+i*.038,gold);break;
    case 'linen':case 'bed':case 'cloth':b(0,.24,0,2.25,.2,1,type==='cloth'?0xb43944:0xae7645);o(0,.45,0,1.08,.3,.45,white);break;
    case 'table':case 'manger':case 'altar':b(0,.67,0,2,.32,1.12,wood);for(let i of [-1,1])b(i*.67,.34,0,.22,.8,.82,wood);
      if(type==='manger'){o(0,1,0,.66,.23,.32,white);o(-.44,1.1,0,.24,.25,.26,0xb77a51);}break;
    case 'bread':for(let i=-1;i<=1;i++)o(.52*i,.31,0,.32,.23,.45,0xf1b457);break;
    case 'scroll':b(0,1,0,1.4,1.7,.12,white);for(let i of [-1,1])rod(0,1+i*.82,0,.135,1.67,wood).rotation.z=1.57;
      for(let i=0;i<4;i++)b(0,.65+i*.23,.09,.91,.055,.06,wood);break;
    default:throw Error('Missing prop '+type);
   }return p;
 }

 // Side-on stages use real landing surfaces. Scene objects live only for this beat.
 let set;
// Each of these replaces the generic target with an action tied to the passage.
function compose(q){
 const id=S.level.id,tag=id+'/'+(line.originalIndex??index);
 const lineAt=(x,c)=>box(x,.08,0,.13,.07,3.4,c);
 const guest=(name,x,c,female=false)=>person('visitor'+name,x,0,-1.2,c,female);
 const sit=(m,n)=>{m.position.y=-.23;m.userData.storyActor.body.rotation.x=n;};
 function direct(mode,x){q.mode=mode;goal=x;focus.position.x=x;}
 function lineUp(count,shape,col){
   return Array.from({length:count},(_,i)=>{
     const x=(i-(count-1)/2)*3.5,m=draw(shape,x,0,-.4);
     if(col)m.children.forEach(a=>{if(a.material)a.material=paints.get(col)||a.material;});
     return m;
   });
 }
 if(tag==='1-1/0'){
   const companion=draw('sheep',3,0,-1);
   q.motion.push(t=>companion.position.x=3+.46*Math.sin(t));
 }
 if(tag==='1-2/2'){
   direct('cover',-3);prop.visible=false;
   for(const x of [-3,3]){tree(x,-1.5);for(let j=-2;j<=2;j++)oval(x+j*.43,.45,1.3,.64,.68,.48,leaf);}
   q.hide=oval(-7,3.2,0,.16,.16,.16,gold);
 }
 if(id==='1-4'){
   q.flight=true;q.turn=0;q.wideField=true;q.notes=0;
   q.window=kind==='lift';
   q.last=line.flight==='last';
   const water=q.window?1.15:q.last?.3:.77;
   const sea=box(0,water-.65,-2.85,34,1.3,3,0x4fa5bd);
   for(let i=-4;i<=4;i++)oval(i*3.7,-.5,-2.4,2,1.2,1.5,i%2?0x739958:0xb28454);
   q.motion.push(t=>sea.position.y=water-.65+.045*Math.sin(2*t));
   goal=-4;focus.position.x=goal;
   prop.visible=false;
   // Give the launch deck a visible bow and a planked hull above the water.
   for(let j=0;j<4;j++){
     const x=-8.55-j*.16,y=-.11-j*.23;
     box(x,y,2.61,11-j*.32,.212,.28,j%2?0x91492c:0xb76436);
     for(let i=0;i<6;i++)oval(-4.08-i*1.5,y,2.76,.035,.035,.019,0x573323);
   }
   box(-8.45,.03,2.56,11.04,.095,.38,0xedbd76);
   for(let i=0;i<6;i++)post(-3.25-i*1.62,.48,-1.07,.09,1,wood);
   box(-7.4,.91,-1.07,8.7,.13,.13,wood);
   draw('window',-5.65,0,-1.9);
   q.shutter=box(-5.65,1.4,-1.3,2,1.7,.14,wood);
   if(!q.window)q.shutter.position.x-=2;
   people.forEach((a,i)=>a.x=-5.8-i*1.35);
   // A hinged pair of wings and fanned tail keep the birds readable on the return.
   function bird(dark){
     const m=group(-4,1.8,1),body=dark?0x202032:0xfff9ef,tip=dark?0x373950:0xdedbe9;
     oval(0,0,0,.53,.27,.28,body,m);
     oval(.4,.22,0,.226,.235,.23,body,m);
     oval(.67,.2,0,dark?.23:.146,.063,.07,dark?black:gold,m);
     const wings=[];
     for(const d of [-1,1]){
       oval(.48,.26,d*.218,.049,.051,.043,dark?white:black,m);
       const wing=group(0,.08,d*.1,m);wings.push(wing);
       oval(-.035,0,d*.32,.33,.085,.43,body,wing);
       for(let i=0;i<4;i++)oval(-.3+i*.14,0,d*(.64+i*.05),.095,.056,.35,tip,wing).rotation.y=-d*.29;
     }
     for(let i=-1;i<=1;i++)oval(-.59,.015,i*.095,.39,.069,.103,tip,m).rotation.y=i*.24;
     q.motion.push(t=>wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.44+.71*Math.sin(12*t))));
     return m;
   }
   q.dove=bird(false);q.dove.visible=!q.window;
   q.leaf=oval(.87,.13,0,.2,.08,.055,leaf,q.dove);q.leaf.rotation.z=-.37;q.leaf.visible=false;
   if(q.window){q.raven=bird(true);q.raven.visible=false;}
   else{
     q.gates=[-1,2.4,5.8].map((x,i)=>{
       const y=(q.last?i!==1:i===1)?3.87:2.12;
       const ring=mesh('flightRing',()=>new T.TorusGeometry(.72,.06,8,28),gold,x,y,.57);
       mesh('flightRim',()=>new T.TorusGeometry(.72,.091,8,28),0x6b3e33,0,0,-.066,ring);
       const note=group(x,y,.57);
       oval(0,0,0,.15,.11,.08,gold,note);
       box(.12,.16,0,.045,.36,.06,gold,note);
       ring.visible=note.visible=false;
       return {ring,note,x,y};
     });
   }
 }
 if(tag==='1-5/0'||tag==='4-6/0'||tag==='3-7/0'){
   direct('fit',0);focus.visible=false;prop.visible=false;
   q.pieces=[];
   for(let i=0;i<4;i++){
     const weaving=id==='3-7',x=weaving?i-1.5:0;
     q.pieces.push(box(x,3.6,-.36,weaving?.94:2.56,weaving?3.22:.62,1,weaving?[0x4552a6,0x923557,0xd5bd82,0x79418d][i]:id==='1-5'?0xbd5e38:0xe9ca90));
     q.pieces[i].visible=!i;
   }
   box(0,.1,-.4,4.3,.2,1.5,wood);
 }
 if(tag==='2-1/1'){
   direct('sky',0);prop.visible=false;focus.visible=false;
   q.stars=Array.from({length:32},(_,i)=>{
     const m=oval(-8+i%9*2,2.6+(i%5)*.54,-2,.1,.1,.1,white);m.visible=false;return m;
   });
 }
 if(tag==='5-1/0'){
   focus.visible=false;
   q.covers=lineUp(3,'bowl');
   q.hidden=0;
   direct('find',-3.5);
   q.covers.forEach((m,i)=>{m.position.z=.6;if(i===q.hidden)m.scale.setScalar(1.23);});
   prop.visible=false;prop.position.set(-3.5,.83,-.1);
 }
 if(tag==='2-5/0'){
   for(let i=0;i<7;i++){
     const wheat=draw('grain',i*2-6,0,-2);
     q.motion.push(t=>wheat.scale.y=.42+1.35*(.5+.5*Math.cos(t*.82-i*.07)));
   }
 }
 if(tag==='3-9/2'){
   q.frogs=[];for(let i=-1;i<=1;i++){
     const frog=group(i*3.7,0,.33);oval(0,.28,0,.5,.32,.34,0x3a8841,frog);
     for(let side of [-1,1]){
       oval(side*.21,.55,.16,.16,.18,.12,0x90c450,frog);
       oval(side*.21,.57,.28,.08,.08,.05,black,frog);
       oval(side*.4,.1,0,.27,.1,.27,0x5c9a38,frog);
     }
     q.frogs.push(frog);q.motion.push(t=>frog.position.y=Math.max(0,1.64*Math.sin(t*3+i*2)));
   }
 }

 if(tag==='3-4/1'){
   direct('part',-4);prop.position.set(-4,0,-1);
   q.walls=passage?[]:[-1,1].map(d=>box(d*4,1.6,-2,8,4,2,0x397eac));
 }
 if(tag==='3-5/0'){
   direct('portions',-3.5);focus.visible=false;prop.visible=false;
   q.dishes=lineUp(3,'bowl');
   q.food=Array.from({length:4},(_,i)=>oval(i-.7,.43,1,.28,.17,.2,white));
 }
 if(tag==='3-5/2'){
   const flow=box(4,.08,.8,6,.08,.8,0x5bd4e6);
   q.motion.push(t=>flow.scale.x=Math.max(.01,Math.min(6,(t-1.6)*3)));
 }
 
 if(tag==='4-1/1'){
   direct('scatter',-4);q.sheaves=lineUp(4,'grain');q.sheaves.forEach(m=>m.visible=false);
   prop.visible=false;goal=q.sheaves[0].position.x;focus.position.x=goal;
 }
 if(id==='4-3'&&kind==='sling'){
   for(let i=0;i<4;i++)oval(-4+i*.42,.15,.65,.17,.13,.15,0x9c9488);
   for(const side of [-1,1]){
     for(let i=0;i<6;i++){
       const x=side*(6.8+i*.75),m=guest('army'+side+i,x,side<0?0x266c88:0x813029);
       m.rotation.y=-side*.92;
       m.position.z=-2.2-i%2*.5;
       post(x+.42,1.56,-2.35,.032,3.12,wood);
       oval(x+.42,3.12,-2.35,.085,.22,.086,0x808d9f);
     }
     const x=side*8.9;post(x,2.36,-2.8,.085,4.72,wood);
     box(x-side*.7,3.95,-2.82,1.37,1.22,.09,side<0?0x255e86:0x903a33);
   }
 }
 if(tag==='4-5/0'){
   direct('stand',0);q.waitText='Bow and speak before the groups meet';
   q.riders=Array.from({length:3},(_,i)=>guest('rider'+i,6+i,0x623d2f));
   q.motion.push(t=>q.riders.forEach((m,i)=>m.position.x=Math.max(2.6,8-t*1.42)+i));
 }
 if(tag==='4-6/1'){
   for(let i=-3;i<=3;i++)post(i*.62,.12,0,.32,5.3,wood,carried).rotation.z=Math.PI/2;
 }
 if(tag==='5-1/1'){
   direct('stand',3);q.waitText='Stay beside the boy as Elijah prays';
   const child=person('son',5,2.55,-.62,0xac7034,false,.65);child.rotation.z=1.57;
   q.motion.push(t=>{if(q.meter>=1)child.rotation.z=0;});
 }
 if(tag==='5-4/0'){
   direct('stand',2);q.waitText='Hear the seraph’s message';
   const coal=oval(5,1.4,-.4,.19,.16,.14,0xff7225);
   q.motion.push(t=>{coal.position.x=5-Math.min(2.6,t*.8);coal.position.y=1.34+Math.sin(t)*.32;});
 }
 if(tag==='5-8/2'){
   direct('watchman',-4);q.beacons=[-4,0,4].map(x=>{const gap=draw('tower',x,0,-1);gap.scale.setScalar(.62);return oval(x,3.6,-1,.31,.31,.31,gold);});
   q.beacons.forEach((m,i)=>m.visible=i===0);focus.position.x=goal;
 }
 if(tag==='6-1/0'&&kind!=='seeChild'){
   if(!people.some(a=>a.role==='Mary'))guest('Mary',goal-1.47,0x286890,true);
   if(!people.some(a=>a.role==='Joseph'))guest('Joseph',goal+1.47,0x985a36);
 }
 if(tag==='7-1/1'){
   const hurt=guest('hurt',4,0x945624);hurt.rotation.z=1.55;hurt.position.y=.6;
   for(let j=0;j<2;j++){
     const m=guest('passer'+j,2,0x665143);
     q.motion.push(t=>m.position.x=Math.min(12,1+4*t+j*2));
   }
 }

 if(tag==='8-1/0'){
   const crowd=Array.from({length:5},(_,i)=>guest('ascend'+i,i*1.6-4,0x497568));
   q.motion.push(t=>prop.position.y=Math.min(4.9,t*.82));
 }
 if(tag==='8-6/0'){
   for(let i=-3;i<=3;i++)post(i*1.72,1.7,-1.1,.087,3.4,wood);
   direct('stand',-2);q.waitText='Call out! Everyone is here';
 }
 if(tag==='8-7/1'){q.motion.push(t=>{prop.position.x=5+Math.min(7,Math.max(0,t-3));});}
 if(tag==='8-8/0'){
   direct('sound',1);q.rope=box(1,1,0,.07,3.5,.08,white);prop.scale.setScalar(.32);
 }
 if(tag==='8-10/0'){
   for(let j=0;j<7;j++){const x=j*2-6;post(x,1,-1.4,.1,2,gold);oval(x,2.1,-1.4,.16,.31,.16,0xff9a29);}
 }
 if(tag==='8-12/0'){
   prop.visible=false;
   [0xfaf8ec,0xa23a25,0x252531,0xb9bf96].forEach((color,i)=>{
     const mount=api.animalMesh('horse');
     mount.traverse(m=>{
       if([0xa0663a,0x8a5530].includes(m.material?.color?.getHex()))m.material=api.mat(color);
     });
     mount.rotation.y=1.27;stage.add(mount);cast.set('sealHorse'+i,mount);
     const rider=person('sealRider'+i,0,0,0,[gold,0x572335,0x645969,0x607054][i],false,.84);
     rider.rotation.y=1.15;
     q.motion.push(t=>{
       const x=i*3.45-8.6+Math.min(5,t*1.6);
       mount.position.set(x,2.24+.052*Math.sin(t*9+i),-3);
       rider.position.set(x,mount.position.y+mount.userData.back-.17,-3);
     });
   });
   box(0,2.02,-3.1,30,.4,2,0x76616b);
   focus.position.y=1.9;
 }
 if(tag==='8-12/1'){
   const stars=Array.from({length:16},(_,i)=>oval(i-8,5,-2,.09,.09,.09,white));
   q.motion.push(t=>stars.forEach((m,i)=>{m.position.y=5.5-Math.min(6.2,Math.max(0,t-i*.14)*3);}));
 }
 if(tag==='8-12/2'){
   for(let j=0;j<12;j++)guest('nation'+j,j*1.4-7,white,j%2===0).position.z=-2-j%2;
 }
 if(tag==='8-13/0'){for(const x of [-2,1,4])draw('scroll',x,0,-1);}
 if(tag==='8-9/1'){box(0,.02,2,30,.065,1,0x56d7e4);for(const x of [-5,0,5])tree(x,-2);}
}
function storyAction(q,dt,near,any,incoming,tap,end){
 const mode=q.mode;
 const inPlace=Math.abs(near.x-goal)<1.62;
 const cue=txt=>setHint((near.x<goal?'→ ':'← ')+txt);
 const sound=()=>api.bell?.((step+1)%3);
 if(mode==='fit'){
   const loom=S.level.id==='3-7',m=q.pieces[step],offset=Math.sin(age*2.25)*2.72;
   m.position.x=(loom?step-1.5:0)+offset;
   setHint((Math.abs(offset)<.98?'NOW · ':'When centered · ')+tap+' · '+line.action+' '+step+'/4');
   if(any&&(Math.abs(offset)<.98||++work>=3)){
     m.position.set(loom?step-1.5:0,loom?1.91:.48+step*.63,-.36);sound();work=0;
     if(++step===4)end();else q.pieces[step].visible=true;
   }
   return;
 }
 if(mode==='find'){
   const i=q.covers.findIndex(m=>Math.abs(near.x-m.position.x)<1.46);
   setHint(tap+' · '+line.action+' · Look for the tallest one');
   if(i>=0&&any){
     q.covers[i].visible=false;
     if(i===q.hidden){prop.visible=true;end();}else {api.sfx?.('jump');setHint('Look under the taller one.');}
   }
   goal=(q.hidden-1)*3.5;
   return;
 }
 if(mode==='cover'&&Math.abs(near.x-3)<1.5)goal=3;
 if(!inPlace&&!phase){cue(line.action);return;}
 if(mode==='cover'||mode==='stand'||mode==='stop'||mode==='sky'){
   q.meter=Math.min(1,q.meter+(Math.abs(incoming)<.23?dt/(mode==='sky'?4:2):any?.15:0));
   if(mode==='sky')q.stars.forEach((m,i)=>m.visible=i<=q.meter*32);
   if(mode==='cover')q.hide.position.x=near.x;
   setHint((q.waitText||line.action)+' · Stay still · '+Math.round(q.meter*100)+'%');
   if(q.meter>=1)end();
 }else if(mode==='part'){
   phase=1;q.meter=Math.min(1,q.meter+dt*.3);
   q.walls.forEach((m,i)=>m.position.x=(i?1:-1)*(4+6*q.meter));setHint('The LORD is opening a path through the sea.');
   if(q.meter>=1)end();
 }else if(mode==='portions'){
   const order=[0,2,1,1];
   goal=q.dishes[order[step]].position.x;focus.position.x=goal;
   setHint('One portion each · two for the sixth day · '+tap);
   if(any&&Math.abs(near.x-goal)<1.6){
     const m=q.food[step];m.position.set(goal,1.14+step*.05,0);sound();
     if(++step===4)end();else goal=q.dishes[order[step]].position.x;
   }
 }else if(mode==='sound'){
   const depth=step?1.3:2.74;
   const len=depth*(Math.sin(age*2.2)+1)/2;
   prop.position.set(1,3-len,0);q.rope.scale.y=len;q.rope.position.y=3-len/2;
   setHint(tap+' · Read the line at the bottom · '+(step?'15 fathoms':'20 fathoms'));
   if(any&&(len>depth*.78||++work>=4)){work=0;sound();if(++step===2)end();}
 }else{
   const list=q.money||q.sheaves||q.beacons;
   setHint(tap+' · '+line.action+' · '+(step+1)+'/'+list.length);
   if(any){
     const m=list[step];
     if(q.money)m.position.set(6,1.12+step*.13,0);
     else if(q.sheaves)m.visible=true;
     else m.visible=false;
     sound();
     if(++step===list.length)end();
     else{goal=list[step].position.x;focus.position.x=goal;if(q.beacons)list[step].visible=true;}
   }
 }
}


// A family can split up to cover the two ends of a scene or play all parts solo.
function stageEncounter(q){
 const k=kind;
 const start=(...actions)=>{
   q.actions=actions;q.turn=0;prop.visible=false;
   q.ready=post(0,.04,0,.62,.08,0x59d3e8);q.ready.visible=false;
   goal=actions[0][0];focus.position.set(goal,0,0);
 };
 const actor=(name,x,c,scale=.98)=>person('play-'+name,x,0,-1.15,c,false,scale);
 const teacher=x=>{
   if(!cast.has('teacher'))cast.set('teacher',api.storyPerson(white,0x853d32,1.08,{register:false,beard:true,skin:0xab6c46,hair:0x402418}));
   const m=cast.get('teacher');stage.add(m);m.position.set(x,0,-1.15);m.rotation.y=-.72;return m;
 };
 const point=(x,text,result,play)=>[x,text,result,play];
 const feast=(x)=>{
   draw('table',x,0,-1);const bread=draw('bread',x,1,-1);bread.scale.setScalar(.67);return bread;
 };
 const clayJar=(x,z)=>{
   const g=group(x,0,z);
   oval(0,.34,0,.33,.38,.33,0xb9663b,g);
   post(0,.68,0,.17,.24,0xa1522c,g);
   post(0,.795,0,.2,.08,0xd4884f,g);
   post(0,.84,0,.145,.015,0x4b8796,g);
   mesh('potHandle',()=>new T.TorusGeometry(.16,.036,8,16),0xa45934,.28,.55,0,g);
   return g;
 };
 const flourBowl=(x,z)=>{
   const g=group(x,0,z);
   oval(0,.25,0,.56,.29,.46,0x94512c,g);
   post(0,.38,0,.54,.08,0xe29f53,g);
   return oval(0,.46,0,.46,.11,.41,0xffedc8,g);
 };
 const passoverTable=x=>{
   draw('table',x,0,-1);
   for(let i=0;i<3;i++)post(x-.52,.88+.07*i,-1,.38,.066,i%2?0xe2b26f:0xf2ce90);
   oval(x+.13,1,-1,.32,.17,.24,0x8d482b);
   for(let i=-2;i<=2;i++)oval(x+.64+.07*i,1.05,-1,.068,.23,.09,i%2?0x468548:0x6d9b39).rotation.z=-.31*i;
 };
 const fire=x=>{
   for(let j=-2;j<=2;j++){
     oval(x+j*.32,.14,-1,.26,.22,.25,0x553438);
     const m=oval(x+j*.27,.32,-1,.13,.22,.15,j%2?0xff7733:gold);
     q.motion.push(t=>m.scale.y=.23+.09*Math.sin(7*t+j));
   }
 };
 const water=(z=-2)=>{box(0,.03,z,33,.1,4,0x348fba);
   for(let j=-8;j<=8;j++)box(j*1.25,.1,z+Math.sin(j),.69,.06,.075,white);
 };
 // Linked actions. A second player can prepare the next station or help from afar.
 const present=name=>people.some(a=>a.role===name);
 const guest=(name,x,c=0x974a45)=>present(name)?null:actor(name,x,c);

 const move=(m,x,y,z)=>m.position.set(x,y,z);
 const pitch=(m,n)=>{if(m?.userData.storyActor)m.userData.storyActor.body.rotation.x=n;};
 const station=(x,caption,result,play,mode)=>[x,caption,result,play,mode];
 // Linked scenes share the movement and accessibility controls of the journey.
 const reveal=m=>{m.visible=false;return ()=>{m.visible=true;};};
 const drift=(m,to,speed=1)=>{const from=m.position.x;let p=0;
   q.motion.push(()=>{p=S.gentleMotion?1:Math.min(1,p+q.delta*speed);m.position.x=from+(to-from)*p;});};
 const clouds=(color,y)=>{
   const g=group(0,y,-2.4);
   for(let j=-6;j<=6;j++)oval(j*1.35,.38*Math.sin(j),0,1.8,.84+.34*Math.cos(j),1,color,g);
   q.motion.push(t=>g.position.x=Math.sin(t*.8)*.55);
   return g;
 };
 const choir=(n,c)=>{
   for(let j=0;j<n;j++){
     const x=(j-(n-1)*.5)*1.42;
     const a=person('choir'+k+j,x,0,-2.1,c||[0x416893,0x983844,0x257661,0xc58b46][j%4],j%3===1,.86);
     q.motion.push(t=>a.rotation.y=.35*Math.sin(t+j));
   }
 };
 const court=()=>{
   if(line.place==='palace')return; // Already framed by the colonnade in layout.
   for(let j=-3;j<=3;j++){
     post(j*3,2.5,-3,.38,5,0xf3d8a7);
     for(const y of [.24,4.72])box(j*3,y,-3,1.14,.43,1.12,gold);
   }
   box(0,5,-3,20,.36,1,wood);
 };
 const choice=(answer,options,label,result,play)=>{
   q.answers=options;
   for(const x of [-5,0,5])draw('scroll',x,0,-1).scale.setScalar(.68);
   return station(answer,label,result,play,'match');
 };
 const harmony=(x,label,result,play)=>station(x,label,result,play,'harmony');
 const pair=(x,label,result,play)=>station(x,label,result,play,'relay');
 const pulse=(x,label,result,play)=>station(x,label,result,play,'beat');
 const arch=(x,c)=>{
   for(const side of [-1,1])post(x+side*1.28,1.44,-2,.22,2.88,c);
   for(let i=0;i<9;i++)oval(x+1.28*Math.cos(i*Math.PI/8),2.88+1.28*Math.sin(i*Math.PI/8),-2,.38,.38,.4,c);
 };
 if(k==='signs'){
   const rod=post(-4,1,-1,.07,2,wood),snake=group(-4,.16,-1);
   for(let i=0;i<16;i++)oval(i*.16,0,Math.sin(i*.6)*.34,.16,.13,.16,0x706635,snake);
   oval(2.48,.05,0,.25,.17,.19,0x47452c,snake);
   const show=reveal(snake);
   q.motion.push(t=>snake.rotation.y=.11*Math.sin(t*5));
   oval(2.52,.14,.16,.04,.04,.04,gold,snake);
   box(2.86,.025,0,.45,.025,.03,0x9c3525,snake);
   start(point(-4,'Throw down the staff','It became a serpent! Moses ran from it.',()=>{rod.visible=false;show();}),
    point(-8,'Run back','The LORD told Moses to take it by the tail.'),
    pulse(-4,'Take the tail','It was a staff again. God gave Moses another sign.',()=>{rod.visible=true;snake.visible=false;}),
    point(1,'Put your hand inside your cloak','When Moses drew it out, his hand was diseased, white as snow.'),
    point(-2,'Put it inside once more','The LORD restored his hand. If they still refused to listen, water from the Nile would turn to blood on dry ground.'));
 }
 if(k==='holyGround'){
   const bush=group(4,0,-1.2);
   // Keep green leaves visible through the fire. Bend the tips away from the center.
   const fireShape=()=>{
     const shape=new T.LatheGeometry([[0,0],[.27,.14],[.33,.42],[.19,.78],[.11,1.04],[0,1.44]].map(([r,y])=>new T.Vector2(r,y)),9);
     const points=shape.attributes.position;
     for(let i=0;i<points.count;i++)points.setX(i,points.getX(i)+.24*points.getY(i)**2);
     shape.computeVertexNormals();return shape;
   };
   const tongues=[];
   for(let i=-3;i<=3;i++){
     const x=i*.5,h=1.68-.1*i*i+.14*Math.cos(4*i);
     const limb=post(x*.5,h*.5,0,.087,Math.hypot(h,x),0x733820,bush);
     limb.rotation.z=-Math.atan2(x,h);
     for(const d of [-1,1]){
       const leaves=oval(x+d*.18,h,.22,.38,.32,.37,d>0?0x456421:0x859632,bush);
       leaves.rotation.z=d*.52;
     }
     for(let j=0;j<2;j++){
       const f=mesh('flame',fireShape,j?0xffce38:0xf45b11,x,h-(j?.44:.26),j?.58:-.24,bush);
       f.rotation.y=i%2?Math.PI:0;
       const size=j?.56:.99+.19*Math.sin(4*i);
       f.scale.set(size,size,size);tongues.push({f,size});
     }
   }
   for(const x of [-6,1.7,6.2])draw('rock',x,0,-2.1).scale.setScalar(.66);
   q.motion.push(t=>tongues.forEach(({f,size},i)=>f.scale.y=size*(1+.09*Math.sin(t*4.3+i))));
   const glow=new T.PointLight(0xffc45c,4,7);
   glow.position.set(4,2,0);stage.add(glow);
   box(.1,.04,0,.14,.08,3.5,gold);
   const shoes=group(-2,.09,.86);shoes.visible=false;
   for(const d of [-1,1]){
     oval(d*.24,0,0,.18,.077,.38,wood,shoes);
     oval(d*.24,.07,0,.18,.065,.1,0xe6b566,shoes);
   }
   q.motion.push(t=>{glow.intensity=4+.24*Math.sin(t*5);});
   const m=people[0];
   start(point(-1,'Remove your sandals','Moses hid his face. The LORD had seen His people suffer. He would send Moses to Pharaoh to bring them out of Egypt.',()=>{
     shoes.visible=true;shoes.position.x=m.x-.9;pitch(m.m,.54);
   }),point(-1,'Ask as Moses','Moses: Who am I to go to Pharaoh and bring Israel out of Egypt?'),
   point(-1,'Hear the promise','God promised to be with Moses. The people would worship God on this mountain.',()=>pitch(m.m,.18)),
   point(-1,'Ask about God’s name','Moses: When the Israelites ask me Your name, what shall I say?'),
   point(-1,'Listen to the answer','God answered, “I AM THAT I AM.” Moses was to tell Israel that I AM had sent him. (Exodus 3:14)',()=>pitch(m.m,0)));
 }
 if(k==='brother'){
   draw('rock',-5,0,-2);draw('rock',5,0,-2);
   const aaron=q.sibling=people.find(a=>a.role==='Aaron');
   const other=aaron?.m||actor('Aaron',.54,0xb95841);
   if(aaron)aaron.x=7;
   other.rotation.y=-1.3;
   start(station(0,'Greet your brother','Aaron met Moses at the mountain of God and kissed him. Moses told him everything the LORD had said and about the signs.',()=>{
     q.hug=[people[0].m,other];
     q.hug.forEach((m,i)=>{
       m.position.set(i?.42:-.42,0,i?.25:.6);m.rotation.y=i?-1.35:1.35;
       const a=people.find(p=>p.m===m);
       if(a){a.x=m.position.x;a.shadow.position.set(a.x,.04,m.position.z);a.band.position.set(a.x,2.3,m.position.z);}
     });
   },'reunion'));
 }
 if(k==='eldersOfIsrael'){
   draw('house',-6,0,-3);draw('house',6,0,-3);
   const elders=[0,1].map(i=>{
     const member=people[i+2],x=4+i*1.6;
     if(member){member.x=x;return member.m;}
     return actor('elder'+i,x,i?0x8b552b:0x347269);
   });
   const moses=people[1]?.m||actor('Moses',-3,0x77664c);
   if(people[1])people[1].x=-3;
   const rod=draw('staff',-3,0,.65);
   q.motion.push(()=>{
     rod.position.x=moses.position.x+.5;
     rod.rotation.z=q.signaled?-.64:0;
   });
   start(point(-3,'Hear Moses’ message','Moses told Aaron the words of the LORD and about the signs.'),
     point(2,'Tell the elders','Aaron: The LORD has seen your suffering. He will bring you out of Egypt.'),
     point(3,'Stand with the people','The signs were shown before the people. They believed. When they heard that the LORD had seen their suffering, they bowed and worshiped.',()=>{
       elders.forEach(m=>pitch(m,.68));
     }));
 }
 if(k==='windRoom'){
   court();const flames=[];
   for(let i=-4;i<=4;i++){
     const wind=box(i*2,3+i*.18,-1,1.7,.045,.04,white);
     q.motion.push(t=>wind.position.x=((i*2+10+t*6)%20)-10);
   }
   for(const a of people){
     const f=group(0,0,0);flames.push(f);
     for(const s of [-1,1])oval(s*.09,0,0,.1,.31,.12,s>0?gold:0xf77527,f).rotation.z=-s*.32;
     q.motion.push(t=>f.position.set(a.x,2.68+.08*Math.sin(t*7),a.m.position.z));
     f.visible=false;
   }
   start(point(-2,'Look above the disciples','Tongues like fire rested on each of them.',()=>flames.forEach(f=>f.visible=true)),
    harmony(4,'Listen to the voices','The Holy Spirit filled them. He enabled them to speak in other languages.'));
 }
 if(k==='tongues'){
   choir(8);
   start(pulse(-5,'Listen with the Egyptians','They heard the mighty works of God in their own language.'),
    pulse(5,'Listen with the Romans','Visitors from Rome heard too. Some were amazed. Others made fun of the disciples.'),
    choice(0,['Their own fame','A new tax','God’s mighty works'],'What did the crowd hear','They heard about God’s works. At Babel people were scattered. Here many languages carried one message.'));
 }
 if(k==='sermon'){
   choir(11);start(pair(-2,'Stand before the crowd','Peter told them that Jesus had been crucified and killed.'),
     pulse(5,'Tell what the witnesses saw','God raised Jesus from the dead. The apostles were witnesses. God made this Jesus both Lord and Christ.'));
 }
 if(k==='askPeter'){
   if(!people[1])actor('Peter',2,0x1e3a8a);
   start(point(.35,'Ask Peter','Men and brethren, what shall we do?'),
     point(.35,'Hear Peter’s answer','Peter: Repent and be baptized, every one of you, in the name of Jesus Christ for the forgiveness of sins. You will receive the gift of the Holy Spirit.'),
     pair(-5,'Tell the others','The promise is for you, your children, and all who are far off, as many as the Lord our God calls.'));
 }
 if(k==='hearts'){
   water();choir(9,white);
   start(choice(5,['Buy a place','Repent and be baptized','Win a race'],'What did Peter tell them','Peter called them to repent and be baptized in Jesus Christ’s name for the forgiveness of sins. He promised the gift of the Holy Spirit.'),
    pair(-5,'Welcome the new believers','About three thousand received the word and were baptized that day. They learned, shared meals and prayed together.'));
 }
 if(k==='threshold'||k==='coal'){
   court();draw('altar',0,0,-1.55);
   box(0,2.8,-3.7,22,6,.14,0x431f40);
   for(const side of [-1,1]){
     box(side*1.24,2.64,-3.42,2.22,5,.1,0x892647);
     box(side*.24,2.64,-3.28,.08,5,.1,gold);
     fire(side*6.7);
   }
   for(let i=0;i<4;i++)box(0,.13+i*.22,-2.68,5-i*.64,.24,.86,gold);
   for(const side of [-1,1]){
     const host=group(side*4,3.1,-1.85);
     for(let i=-1;i<=1;i++)for(const s of [-1,1]){
       const wing=group(0,i*.24,0,host);
       wing.rotation.z=s*i*.74;
       for(let f=0;f<5;f++)oval(s*(.65+.057*f),.075*f-.15,.02*f,.55+.085*f,.086,.086,f%2?white:0xffda85,wing).rotation.z=s*f*.038;
     }
     oval(0,0,0,.24,.67,.24,gold,host);
     q.motion.push(t=>host.position.y=3.2+.23*Math.cos(t*2));
   }
   const smoke=clouds(0xc3b5ae,3.9);smoke.position.z=-2.85;
   if(k==='threshold'){
     const fill=reveal(smoke);
     start(pulse(-4,'Listen on the left','The seraphim called to one another. Each had six wings.'),
       pulse(4,'Hear the answering call','Holy, holy, holy! The whole earth is full of his glory.',()=>{q.shake=age;fill();}),
       station(0,'Stay by the doorway','The doorposts shook at their voices. Smoke filled the house.',null,'hold'));
   }else{
     const ember=oval(0,1.13,-1,.17,.18,.17,0xff5522);
     start(point(-3,'Confess unclean lips','A seraph took a burning coal with tongs and touched Isaiah’s lips. His guilt was taken away.',()=>{drift(ember,-3,1.7);ember.position.y=1.55;ember.position.z=.45;}),
      choice(5,['Hide','Send me','Send no one'],'How did Isaiah answer','Isaiah offered to go. He would speak even though the people would refuse to listen.'));
   }
 }
 if(k==='procession'){
   court();const ark=group(-5,1.05,-1.35);
   box(0,0,0,2,1.18,1,gold,ark);box(0,.61,0,2.22,.14,1.18,0xffe698,ark);
   for(const side of [-1,1]){
     box(0,-.26,.57*side,5,.12,.12,wood,ark);
     oval(side*.47,.93,0,.62,.17,.24,gold,ark).rotation.z=-side*.47;
   }
   const carriers=[-1,1].map(side=>actor('bearer'+side,0,white));
   q.motion.push(t=>{
     ark.position.x=-5+5*Math.min(2,q.turn+q.meter);
     ark.position.y=1.44+.04*Math.sin(7*t);
     carriers.forEach((m,i)=>{m.position.set(ark.position.x+(i?1.8:-1.8),0,-1.58);m.rotation.y=1.38;});
   });
   start(pair(-4,'Keep the procession together','The two stone tablets Moses placed inside were in the ark.'),
     pair(5,'Walk beneath the wings','The priests set the ark down and came out of the holy place.'));
 }
 if(k==='oneSong'){
   court();choir(9,white);draw('horn',-5,1,-1);
   start(pulse(-5,'Sound the trumpets','The singers and trumpeters made one sound.'),
    harmony(4,'Join the thanksgiving','They praised the LORD for his goodness and enduring mercy. The glory of the LORD filled the house in a cloud. The priests could not continue.',()=>clouds(white,2.1)));
 }
 if(k==='prayerCourt'){
   court();draw('altar',0,0,-2);
   start(station(0,'Kneel with Solomon','Even heaven cannot contain God. How could this house contain him?',()=>people.forEach(a=>pitch(a.m,.72)),'hold'),
    point(4,'Hear the prayer for strangers','Solomon asked God to hear even a foreigner praying toward this house, so all peoples might know his name.'));
 }
 if(['city','pearls','orchard','gardenHome'].includes(k)){
   scene.background.setHex(0xf6dc93);
   scene.fog.color.setHex(0xffebb9);
   const city=group(0,0,-3.6);
   for(let i=-8;i<=8;i++){
     const h=4.1+1.4*Math.cos(i*.83);
     const X=i*1.56;
     const gem=[0x149caa,0x844997,0x45b393,0xf09f47][(i+8)%4];
     for(const y of [h*.47,h-.21,h+.21])post(X,y,-2,.663,.14,gold,city);
     post(X,h+.53,-2,.275,.64,gem,city);
     oval(X,h+.91,-2,.177,.28,.176,white,city);
     for(let j=0;j<3;j++)box(X,h*.45+j*.26,-1.38,.18,.18,.08,gem,city).rotation.z=.785;
     post(i*1.56,h/2,-2,.59,h,0xffffec,city);
     oval(i*1.56,h,-2,.61,.55,.61,0xffdb6b,city);
     for(const side of [-1,1])box(i*1.56+side*.18,h-.72,-1.42,.17,.44,.08,0xe3aa4a,city);
   }
   for(let i=-14;i<=14;i++){
     const sparkle=oval(i*.72,.42,-.74,.05,.05,.05,white);
     q.motion.push(t=>{sparkle.position.y=.4+((t*.5+Math.abs(i*1.72))%3);sparkle.scale.y=.08+.06*Math.cos(3*t+i);});
   }
   for(let i=-10;i<=10;i++){
     const h=2+Math.cos(i*1.6);
     box(i,h/2,0,.98,h,1,[0x489bb2,0x9477cb,0xe58763,0x51af94][(i+12)%4],city);
     box(i,h,0,1,.23,1,gold,city);
     box(i,h*.5,.52,.6,h*.75,.044,0x2d566f,city);
     for(let j=0;j<3;j++)box(i,h*(.26+j*.22),.58,.2,.2,.07,j%2?gold:white,city).rotation.z=.785;
     box(i,.12,.47,1,.21,.23,gold,city);
   }
   box(0,.008,0,21,.04,2.1,0xe8b945);
   // No sun or moon over the city. The river glimmers beneath the gold street.
   if(k==='city'||k==='pearls'){
     box(0,-1,4.96,32,2,4.19,0x2daea9);
     for(let j=0;j<34;j++){
       const x=-13+j*.8,z=3.14+(j*1.67)%3.42;
       const gleam=box(x,.031,z,.47,.027,.056,j%2?white:0xb6fdf4);
       q.motion.push(t=>{gleam.position.x=x+.32*Math.sin(t*1.8+j);});
     }
     for(const x of [-10,10]){
       tree(x,-2.1);
       for(let j=0;j<9;j++)oval(x+1.48*Math.sin(j*2.4),3+.68*Math.cos(j*2.4),-1,.135,.17,.14,j%2?0xea6c4f:gold);
     }
   }
   if(k==='city'){
     q.motion.push(()=>city.position.y=S.gentleMotion?0:Math.max(0,5-age*1.25));
     start(point(-3,'Look toward the city','God will dwell with his people. He will wipe away every tear.'),
       pair(5,'Remember what has passed','No more death, sorrow, crying or pain. The one on the throne makes all things new.'));
   }else if(k==='pearls'){
     for(const x of [-5,0,5])arch(x,white);
     start(pulse(-5,'Find the pearl gates','Twelve gates, each a pearl. John saw the names of the twelve tribes.'),
       pulse(0,'Follow the gold street','The foundations bear the names of the twelve apostles of the Lamb.'),
       pulse(5,'Look for the light','The city needs neither sun nor moon. God’s glory lights it and the Lamb is its lamp. The gates never shut.'));
   }else{
     water();for(const x of [-5,5]){
       tree(x,-1);for(let i=0;i<6;i++)oval(x+.81*Math.cos(i),2.3+.6*Math.sin(i),-.23,.17,.21,.18,i%2?gold:0xfc6954);
     }
     if(k==='orchard'){
       q.river=true;
       box(0,.08,0,7.8,.14,4,0x2a9fbc);
       for(let i=-1;i<=1;i++){
         const x=i*2.55;
         post(x,.15,0,1.01,.32,0xf9dea1);
         post(x,.33,0,.76,.055,0xfff7d1);
       }
     }
     if(k==='orchard')start(pair(-5,'Follow the first bank','The tree bears twelve kinds of fruit, yielding fruit every month.'),
       pair(5,'Trace the other bank','Its leaves are for the healing of the nations.'));
     else start(harmony(0,'Hear the promise','Jesus promises to come soon. The Spirit and the bride invite whoever is thirsty to take the water of life freely.'),
       point(6,'Join John’s answer','Amen. Come, Lord Jesus!'));
   }
 }
 const challenger=(name,x,c)=>{
   const m=actor(name,x,c,1.13);
   q.motion.push(t=>{m.rotation.y=(x<0?1:-1)*(.9+.16*Math.sin(t*3));});
   q.opponent=m;return m;
 };
 const wall=()=>{
   for(let j=-9;j<10;j++)for(let i=0;i<(Math.abs(j)<2?1:3);i++)
     box(j+i%2*.28,.39+.8*i,-2.55,.96,.76,.84,(i+j)%2?0xbe9565:0xa77959);
 };
 // Staged stories use the same inputs for keyboard, touch and each gamepad.
 const childInManger=()=>{
   const trough=draw('manger',1,0,-1);
   for(let i=-4;i<=4;i++)box(1+i*.19,.9,-1,.09,.36,.39,0xe5b455).rotation.z=-i*.2;
   const baby=group(.96,1.22,-.81);
   oval(.19,0,0,.52,.22,.21,white,baby);
   for(let i=-1;i<=1;i++)oval(.2+i*.19,.015,0,.055,.225,.218,0xdcc391,baby).rotation.z=i*.27;
   oval(-.35,.1,0,.24,.24,.22,0xb4784f,baby);
   box(-.41,.12,.21,.09,.021,.025,black,baby);
   q.motion.push(t=>baby.position.y=1.22+.014*Math.sin(t*2));
   return baby;
 };
 const angel=x=>{
   const a=person('messenger'+x,x,1.45,-1.7,white,true,1);
   for(const side of [-1,1])for(let j=0;j<4;j++)oval(side*(.6+j*.09),1.02+j*.12,-.24,.6,.098,.1,j%2?white:0xffe5ab,a).rotation.z=side*.48;
   q.motion.push(t=>a.position.y=1.45+.08*Math.sin(t*2));return a;
 };
 const crossing=(x,label,text,mode='trail')=>station(x,label,text,null,mode);
 const obstacles=(xs,c=0xbe8556)=>{
   q.hurdles=xs;
   for(const x of xs){box(x,.27,0,.64,.54,2.56,c);box(x,.56,0,.68,.06,2.6,white);}
 };
 const emberCourt=()=>{wall();fire(0);for(const x of [-4,4])actor('watch'+x,x,0x74445c);};
 const starPath=()=>{for(let i=0;i<13;i++)draw('star',i*1.36-8,1.58+.68*Math.cos(i*1.86),-2).scale.setScalar(.42);};
 // Chapter-specific props and controls. Blue stations are always optional assists.
 const skyline=(count,base=-3)=>{
   const homes=[];
   for(let i=0;i<count;i++){
     const h=1+((i*7)%5)*.52,x=i*18/count-8.5;
     const home=group(x,0,base-i%2);
     box(0,h/2,0,1.53,h,1,0xbb845c+i%3*0x110d09,home);
     box(0,h,0,1.72,.18,1.2,0xf7da98,home);
     box(0,h-.55,.52,.37,.51,.04,0x603731,home);
     homes.push(home);
   }
   return homes;
 };
 const sailboat=(x,y)=>{
   const g=group(x,y,-2);
   // Keep the old hull footprint for the wreck and storm scenes. Curved
   // profiles share geometry across boats and are disposed with the episode.
   const profile=(name,draw,color,z,depth=0)=>mesh('coaster-'+name,()=>{
     const outline=new T.Shape();draw(outline);outline.closePath();
     return depth?new T.ExtrudeGeometry(outline,{depth,bevelEnabled:false,curveSegments:8}):new T.ShapeGeometry(outline,10);
   },color,0,0,z,g);
   profile('hull',o=>{
     o.moveTo(-2.36,.92);o.quadraticCurveTo(0,.53,2.36,1.06);
     o.quadraticCurveTo(2.05,-.14,1.14,-.16);o.lineTo(-1.16,-.16);
     o.quadraticCurveTo(-2,-.06,-2.36,.92);
   },0x693520,-.64,1.28);
   profile('rail',o=>{
     o.moveTo(-2.34,.9);o.quadraticCurveTo(0,.51,2.35,1.04);
     o.lineTo(2.28,.83);o.quadraticCurveTo(0,.31,-2.27,.71);
   },0xe7a950,.655);
   profile('stripe',o=>{
     o.moveTo(-2.24,.66);o.quadraticCurveTo(0,.25,2.23,.78);
     o.lineTo(2.14,.56);o.quadraticCurveTo(0,.06,-2.14,.48);
   },0x18596a,.66);
   post(.16,2.35,0,.083,3.5,wood,g);
   profile('linen',o=>{
     o.moveTo(.05,3.93);o.quadraticCurveTo(-1.37,2.82,-1.88,1.34);
     o.quadraticCurveTo(-.87,1.62,.05,1.32);
   },white,.06);
   profile('seam',o=>{
     o.moveTo(.05,3.69);o.quadraticCurveTo(-1.05,2.78,-1.59,1.42);
     o.lineTo(-1.42,1.45);o.quadraticCurveTo(-.95,2.71,.05,3.55);
   },0xab503a,.08);
   profile('jib',o=>{
     o.moveTo(.29,3.78);o.lineTo(.29,1.39);o.quadraticCurveTo(1.02,1.73,1.88,1.37);
   },0xebc184,.05);
   profile('pennant',o=>{o.moveTo(.17,4.04);o.lineTo(1.2,3.88);o.lineTo(.17,3.69);},0x9b3033,.105);
   return g;
 };
 const street=(xs,finish,text,result)=>{obstacles(xs);return crossing(finish,text,result);};
 const effort=(x,label,result,play)=>station(x,label,result,play,'teamPull');
 const band=(x,y,c)=>{const m=group(x,y,-1);
   for(let j=0;j<8;j++)oval(.55*Math.sin(j*Math.PI/4),.55*Math.cos(j*Math.PI/4),0,.115,.115,.1,c,m);
   return m;};

 const roadDust=()=>{
   const dust=Array.from({length:32},(_,i)=>oval(i%8,1,-3,.55,.32,.39,0xd4a674));
   q.motion.push(t=>dust.forEach((m,i)=>{m.position.x=9-((i*2.13+t*3)%16);m.position.y=.3+Math.abs(Math.sin(t+i))*.9;}));
 };
 const tower=()=>{for(let i=0;i<6;i++){post(1,i+.47,-3,3.4-.35*i,.94,0xaa6244);post(1,i+.94,-3,3.5-.35*i,.12,0xe39d62);}};
 const ledger=x=>{const page=group(x,1.23,-1);box(0,0,0,1.28,1.69,.11,0xffe8b3,page);
   for(let i=-2;i<=2;i++)box(0,i*.25,.07,.85,.045,.07,wood,page);
   oval(.37,-.58,.18,.21,.22,.09,0x9b2935,page);return page;};
 if(k==='straying'){
   const sheep=[-6,0,6].map(x=>draw('sheep',x,0,-1));
   ledger(0);
   start(...[-6,0,6].map((x,i)=>point(x,'Trace the wandering sheep',[
    'Each one turned to his own way.','Isaiah included himself. All of us had strayed.','The servant bore the sins of others.'][i],
    ()=>drift(sheep[i],[-2,0,2][i],1.5))));
 }
 if(k==='silentLamb'||k==='whichScroll'){
   if(k==='silentLamb'){
     const lamb=draw('lamb',-5,0,-1);
     ledger(5);
     start(point(-5,'Watch the lamb','The servant was silent before those who hurt him.',()=>drift(lamb,3,1.2)),
       point(5,'Remember the words','His life was taken away. Remember this scroll when you hear about Jesus before Pilate.'));
   }else{
     for(const [x,obj] of [[-5,'grain'],[0,'fish'],[5,'lamb']])draw(obj,x,1.9,-1).scale.setScalar(.75);
     start(choice(5,['Grain','A lamb','Fish'],'Which picture fits the scroll','A lamb! Isaiah wrote that his life was taken from the earth.'));
   }
 }
 if(k==='runAlongside'||k==='tellGoodNews'){
   const cart=group(2,0,-1.8);
   box(0,.85,0,5,.36,2,wood,cart);
   for(const side of [-1,1])post(side*1.45,.61,1,.68,.23,wood,cart).rotation.x=Math.PI/2;
   if(people[1])people[1].x=3.4;
   else actor('Ethiopian official',3.4,0x6d28d9);
   const roll=draw('scroll',2.72,.56,.4);
   roll.scale.setScalar(.42);
   for(const side of [-1,1])post(2.34*side,1.46,0,.09,1.25,wood,cart);
   box(0,2.1,0,4.88,.13,1.9,gold,cart);
   q.motion.push(t=>{
     cart.position.y=Math.sin(t*7)*.055;
     if(k==='tellGoodNews'&&q.turn)roll.position.x=Math.max(1.22,roll.position.x-q.delta*2);
   });
   if(k==='runAlongside'){
     start(point(2,'Ask about the scroll','Philip: Do you understand what you are reading?'),
       point(2,'Listen to his reply','Official: How can I unless someone guides me?'));
   }else{
     start(point(.4,'Sit beside the reader','Official: Is the prophet talking about himself or someone else?'),
       point(2,'Tell him about Jesus','Philip began with this very passage and told him the good news about Jesus. Jesus died for our sins and rose again.'));
   }
 }
 if(k==='twoDenarii'){
   const desk=group(3,0,-1.3);
   box(0,.77,0,3.8,.25,1.2,wood,desk);
   for(const x of [-1.6,1.6])box(x,.38,0,.18,.76,.75,wood,desk);
   if(people[1])people[1].x=3.6;
   else actor('Innkeeper',3.6,0x166534);
   const coins=[0,1].map(i=>post(0,.9,.4,.21,.08,gold));
   coins.forEach(m=>m.rotation.x=Math.PI/2);
   q.motion.push(()=>{
     coins.forEach((m,i)=>{
       const target=q.turn?2.62+i*.48:people[0].x+.28+i*.46;
       m.position.x=q.turn?Math.min(target,m.position.x+q.delta*3):target;
     });
   });
   start(point(1.65,'Give the two coins','Samaritan: Take care of him.'),
     point(1.65,'Promise to return','Samaritan: When I return, I will repay you for anything extra you spend.'));
 }
 if(k==='whichNeighbor'){
   actor('Jesus',-7,0xe7dfcd);
   start(choice(0,['The priest','The Levite','The one who showed mercy'],'Who was his neighbor','Jesus told him to go and do the same.'));
 }
 if(k==='haltCart'){
   water();
   const cart=group(-6,0,-1.5);
   box(0,1.05,0,3.3,1.4,1.4,wood,cart);
   const wheels=[-1,1].map(x=>post(x,.62,.78,.65,.22,gold,cart));
   wheels.forEach(m=>m.rotation.x=Math.PI/2);
   q.motion.push(t=>{if(!q.turn)cart.position.x=Math.min(4,-6+t*2);});
   start(pair(4,'Call for a stop at the water','Official: I believe that Jesus Christ is the Son of God.',()=>cart.position.x=4));
 }
 if(k==='riverJoy'){
   water();
   const m=person('play-Philip',-1.55,0,0,0x246b75);
   people[0].x=0;
   box(-7.65,.02,0,4.7,.1,4.6,0xe6be82);
   box(6.9,.02,0,5,.1,4.6,0xe6be82);
   people.slice(1).forEach((a,i)=>a.x=-8.8+i*1.35);
   q.until=4;q.waitLabel='Come up from the water with Philip';
   q.motion.push(()=>{
     const d=S.gentleMotion?(age>3?0:1):Math.min(1,age,Math.max(0,4-age));
     m.position.y=-.5*d;q.depth=d;
     if(age>=4)m.visible=false;
   });
   start(point(-4,'Look back at the river','The Spirit of the Lord took Philip away. The official saw him no more.'),
     point(6,'Follow the road with joy','The official went on his way rejoicing. Philip appeared at Azotus and preached the good news on the way to Caesarea.'));
 }
 if(k==='hangVeil'){
   const dyes=[0x375cba,0x753787,0xbe3b40];
   for(const x of [-4,4])post(x,2,-2,.14,4,gold);
   box(0,4,-2,8.3,.18,.25,gold);
   const folds=dyes.map((c,i)=>{
     box((i-1)*2.45,4.4,-2,1.6,.35,.18,c);
     return box((i-1)*2.45,3.8,-2,2.48,.1,.17,c);
   });
   q.motion.push(()=>folds.forEach((m,i)=>{
     const h=.17+3.5*(i<q.turn?1:i===q.turn?q.meter:0);m.scale.y=h;m.position.y=3.9-h/2;
   }));
   start(...[-5,5,0].map((x,i)=>pair(x,['Lift the blue panel','Fit the scarlet edge','Join the purple center'][i],
     ['The pattern came from God.','The curtain hung from gold hooks.','The curtain separated the holy place from the most holy place.'][i])));
   [folds[1],folds[2]]=[folds[2],folds[1]];
 }
 if(k==='filledTent'){
   box(2,1.38,-3.2,7,2.76,1.7,0x8c603e);
   for(let i=0;i<12;i++)box(i*.6-1.3,1.44,-2.25,.54,2.88,.19,0xe6be69);
   box(2,2.9,-2.96,7.7,.44,2.5,0x79523e);
   for(let i=0;i<5;i++)box(1+i*.52,1.28,-2,.52,2.58,.18,[0x326ba2,0x815082,0xaf4747,0x815082,0x326ba2][i]);
   const m=actor('Moses',-6,0x88402a);
   const mist=Array.from({length:12},(_,i)=>oval(2+Math.cos(i*2.4)*3,5+i%3,-1.4,2,.99,1,white));
   q.motion.push(()=>{
     const u=S.gentleMotion?1:Math.min(1,age/3);
     mist.forEach((a,i)=>a.position.y=6-u*(3+i%3*.81));m.position.x=-6+4*u;
   });
   q.until=3;q.waitLabel='Stay outside with Moses';
   start(point(-3,'Stop at the entrance','Even Moses could not enter. The Israelites would travel when the cloud lifted and stay when it rested.'));
 }
 if(k==='throne'){
   const hills=Array.from({length:10},(_,i)=>oval(i*2-9,0,-4,2.8,2+i%4,1,0x4a5273));
   const throne=group(0,0,-3);
   for(let i=0;i<4;i++)box(0,.25+i*.5,0,9-i*1.4,.5,3-i*.36,white,throne);
   box(0,3.6,0,3,3.2,.5,white,throne);
   for(const d of [-1,1])post(d*1.6,3.65,0,.14,3.4,gold,throne);
   const books=[-6,-4,4,6].map(x=>group(x,1.3,-1));
   books.forEach((b,i)=>{for(const d of [-1,1])box(.42*d,0,0,.84,.99,.1,i===3?gold:white,b).rotation.y=-.28*d;});
   q.motion.push(()=>{
     const u=S.gentleMotion?1:Math.min(1,age/3);
     hills.forEach(m=>m.position.y=-7*u);throne.position.y=6*(1-u);
     books.forEach((b,i)=>{b.visible=q.turn>0&&(i<3||q.turn>1);});
   });
   q.until=3;q.waitLabel='Watch the earth and sky pass away';
   start(point(0,'Look toward the throne','The books were opened. The dead were judged according to their works.'),
    point(-5,'Look at the books','Another book was opened, the book of life.'),
    point(6,'Witness the judgment','God alone judges. The sea, death and the grave gave up their dead.'));
 }
 if(k==='duraAnswer'){
   start(point(-1.7,'Come before the king',''));
   q.wideField=true;
   const royal=q.royal=actor('Nebuchadnezzar',3.5,0x8a1e37,1.18);
   royal.rotation.y=-1.22;royal.position.y=.46;
   const crown=group(0,.53,0,royal.userData.storyActor.head);
   post(0,0,0,.41,.22,gold,crown);
   for(let j=0;j<7;j++)oval(.33*Math.sin(j*.9),.15,.33*Math.cos(j*.9),.075,.17,.075,gold,crown);
   for(let j=0;j<3;j++)box(3.55,.08+j*.15,-1,3.95-.48*j,.16,2.15,j===2?gold:0x98402a);
   box(3.65,2,-2.65,2,4,.13,0x861e32);
   box(3.65,3.18,-2.51,.7,.7,.11,gold).rotation.z=.78;
   box(7.55,1.71,-1.25,3.1,3.4,1.47,0x813827);
   box(7.55,1.25,-.42,2.42,2.5,.15,0x3c211c);
   for(let i=0;i<4;i++)box(6.38+i*.78,3.56,-1.25,.72,.32,1.62,0xb15e38);
   q.heat=Array.from({length:7},(_,i)=>{
     const tongue=group(6.61+i*.31,.05,-.3);
     const cone=(x,y,z,r,h,color)=>{
       const tip=mesh('furnaceFlame',()=>new T.ConeGeometry(1,1,9),color,x,y,z,tongue);
       tip.scale.set(r,h,r);
       tip.rotation.z=i%2?.12:-.08;
     };
     cone(0,1.08,0,.27,2.08,i%2?0xfb5328:0xf68028);
     cone(.04,.65,.13,.19,1.32,gold);
     cone(-.06,.33,.24,.12,.72,0xffe7aa);
     return tongue;
   });
   q.bindings=Array.from({length:3},()=>{
     const ropes=group(0,0,0);
     for(let i=-1;i<=1;i++)post(0,.72+i*.078,0,.455,.06,0x935831,ropes);
     ropes.visible=false;
     return ropes;
   });
   q.trio=friends.map((name,i)=>{
     const m=people[i]?.m||actor(name,-7,[0x2c69af,0xa72d3e,0x487b59][i]);
     m.name=name;return m;
   });
   q.ranks=[-5.1,-6.45,-7.8];
   q.stood=[false,false,false];
   q.replies=[
     'The friends answered that they had no need to defend themselves before the king.',
     'Their God was able to rescue them from the furnace and from the king’s hand.',
     'Even if He did not, they would not serve the king’s gods or worship the golden image.'
   ];
   q.witness=people[3]?.m||actor('Witness',5.5,0x4e6159);
   q.witness.name='Witness';
 }
 if(k==='jerichoWelcome'){
   start(point(-1.4,'Meet Jesus',''));
   people[0].x=-4.8;
   q.guest=teacher(-2.65);q.guest.rotation.y=1.3;
   q.crowd=[0,1,2].map(i=>people[i+1]?.m||actor('street'+i,-6-i*.96,[0x4d698a,0x945044,0x427253][i]));
   // Street on the left. The opening reveals the house as Zacchaeus goes in.
   box(5,2,-3.25,10.6,4.4,.34,0xc48756);
   box(5,4.21,-3,11,.32,.85,0x774430);
   for(const x of [3.4,7.3]){
     box(x,2.54,-3,1.36,1.56,.18,wood);
     box(x,2.54,-2.88,1.1,1.34,.1,0xffcf70);
     box(x,2.54,-2.77,.12,1.34,.1,wood);
   }
   box(5,.045,-.65,9.7,.08,3.4,0x954137);
   for(let i=0;i<8;i++)box(1+i*1.1,.097,.83,.56,.016,.14,0xf3c27b);
   draw('table',5.4,.08,-1.84);
   draw('bread',5.1,.98,-1.84).scale.setScalar(.64);
   clayJar(6.05,-1.9).position.y=.94;
   for(const x of [-.56,1.2])box(x,1.52,-.58,.24,3.04,.75,0xe3b97c);
   box(.32,3.1,-.58,2.32,.28,1,0xe3b97c);
   q.entry=group(1.06,0,-.66);
   for(let i=0;i<5;i++)box(-.15-i*.292,1.48,0,.278,2.96,.17,wood,q.entry);
   for(const y of [.38,2.42])box(-.73,y,.11,1.48,.16,.09,0xb47846,q.entry);
   oval(-1.21,1.27,.14,.1,.1,.1,gold,q.entry);
   q.space=[0,0,0];
   q.guestX=-2.65;
 }
 if(k==='divideGoods'){
   const guest=teacher(-6.6);guest.rotation.y=.98;
   actor('visitor',7.4,0x4b6854);
   people.slice(1).forEach((a,i)=>{a.x=5+i*1.1;});
   box(0,.34,-1.55,11.2,.18,1.46,wood);
   for(const x of [-4,4])box(x,.16,-1.55,.3,.32,.64,wood);
   const bags=Array.from({length:8},(_,i)=>{
     const x=(i-3.5)*1.25,m=group(x,.52,-1.55);
     oval(0,.45,0,.49,.54,.36,0xcf8643,m);
     post(0,.93,0,.23,.26,0x895029,m);
     post(0,.86,0,.27,.08,gold,m);
     return m;
   });
   q.divider=box(-5,.95,-1.38,.09,1.9,.2,gold);
   q.motion.push(()=>{
     if(!q.turn)return;
     bags.forEach((m,i)=>{
       const dest=(i-3.5)*1.25+(i<4?-1:1);
       m.position.x+=(dest-m.position.x)*(S.gentleMotion?1:Math.min(1,q.delta*5));
     });
   });
   start(station(0,'Split the sacks in half','Zacchaeus · Lord, I give half of what I own to the poor. Four here and four there in our example.',()=>{q.divider.visible=false;},'divide'));
 }
 if(k==='payBack'){
   draw('house',5,0,-3);
   actor('neighbor',5,0x447063);
   const guest=teacher(-.85);guest.rotation.y=-1.15;
   q.motion.push(()=>{guest.rotation.y=q.turn?1.15:-1.15;api.posePerson(guest,{dt:q.delta,talking:q.turn===3,expression:'calm'});});
   const coins=Array.from({length:4},(_,i)=>draw('coin',-4+i*.94,1,-1));
   coins.forEach(m=>m.scale.setScalar(.56));
   q.motion.push(()=>coins.forEach((m,i)=>{
     if(i>=q.turn*2)return;
     m.position.x=Math.min(2.15+i*.95,m.position.x+q.delta*6);
     if(q.turn>=2)m.position.y=Math.max(.04,m.position.y-q.delta*2);
   }));
   start(pair(-4,'Set out the first two coins','One coin taken. Two coins returned so far.'),
    pair(4,'Return two more','Four for one. Jesus had called Zacchaeus before he promised to pay anyone back.'),
    point(.57,'Listen to Jesus','Jesus: Today salvation has come to this house. He too is a son of Abraham. The Son of Man came to seek and save the lost. (Luke 19:9–10, retold)'));
 }

 if(k==='openArk'){
   const gate=draw('gate',0,0,-2),flock=[];
   for(let i=0;i<6;i++)flock.push(draw(i%3===0?'ram':'sheep',i%2?1:-1,0,-1-i*.4));
   q.motion.push(()=>{if(q.turn)flock.forEach((m,i)=>{
     const d=i%2?1:-1;m.position.x=d*Math.min(2+i,Math.abs(m.position.x)+q.delta*2);m.rotation.y=d===1?Math.PI:0;
   });});
   start(point(0,'Listen at the door','God told Noah to leave the ark. Every animal came out by its kind.',()=>gate.visible=false),
     pair(5,'Follow the animals outside','Noah and his household came out too. Now he would build an altar to the LORD.'));
 }
 if(k==='generations'){
   tree(-5,-2);draw('house',0,0,-3);draw('tent',5,0,-3);
   const family=actor('Noah',5,0x475b84);
   start(point(-5,'Leave the field behind','Children grew up and had children of their own. Years became generations.'),
    point(5,'Meet Noah','God saw how great human wickedness had become. He told Noah to make an ark.'));
 }
 if(k==='cupRemember'){
   const cup=draw('cup',-5,0,-1);actor('king',5,0x803f38);
   q.motion.push(()=>{if(q.turn)cup.position.x=people[0].x;});
   start(point(-5,'Remember the two dreams','The cupbearer told Pharaoh that both dreams in prison came true.'),
     point(5,'Tell Pharaoh where Joseph is','Pharaoh sent for Joseph. They hurried him out of the prison.'));
 }
 if(k==='signet'){
   actor('Pharaoh',4,0x7c3aed);
   const seal=post(3.25,1,.4,.22,.1,gold);seal.rotation.x=Math.PI/2;
   q.motion.push(()=>{if(q.turn)seal.position.x=people[0].x+.48;});
   start(point(2.6,'Receive the ring','Only Pharaoh would have higher authority than Joseph.'),
     point(-4,'Go out through Egypt','Joseph was thirty years old when he entered Pharaoh’s service.'));
 }
 if(k==='buyGrain'){
   if(people[1])people[1].x=3.4;
   else actor('Buyer',3.4,0x7c3aed);
   const sack=draw('grain',-4,.7,.4);
   sack.scale.setScalar(.55);
   q.motion.push(()=>{if(q.turn)sack.position.x=q.turn>1?3:people[0].x+.57;});
   start(point(-4,'Measure out grain','A traveler has come to buy food.'),
     point(1.9,'Sell the grain','Joseph sold grain to the Egyptians and to people from other countries.'));
 }
 if(k==='twoSeasons'){
   arch(0,wood);
   const rows=Array.from({length:14},(_,i)=>draw('grain',i%7*1.86-5.6,.3+Math.floor(i/7)*1.2,-2));
   q.motion.push(()=>rows.forEach((m,i)=>m.visible=q.turn===0||i<5));
   start(pair(-5,'Store grain in the good years','The seven years of plenty ended. People cried out for bread.',()=>scene.background.setHex(0xd5a16c)),
     pair(5,'Hear Pharaoh’s answer','Pharaoh told the Egyptians to go to Joseph and do what he told them.'));
 }
 if(k==='slowSpeech'){
   draw('staff',-3,0,-1);
   start(point(-3,'Speak honestly','Moses: Please, Lord, send someone else.'),
     point(-3,'Hear God’s answer','The LORD was angry with Moses. Aaron would speak for him. God would teach them both what to do.'),
     point(4,'Set out with the staff','Moses asked Jethro for leave to return to his people. Jethro told him to go in peace.'));
 }
 if(k==='fieldWelcome'||k==='handfuls'){
   const welcome=k==='fieldWelcome';
   start(point(welcome?-2:-4,welcome?'Meet Ruth':'Glean behind the reapers',''));
   q.partner=people[1]?.m||(welcome?person('play-Ruth',-1,0,0,0x417365,true):actor('Boaz',-6,0x194884));
   q.reapers=[2,3].map((i,j)=>people[i]?.m||actor('fieldWorker'+i,0,j?0x875237:0x487354));
   if(!welcome)q.reapers.forEach((m,i)=>m.position.x=i?1:-3);
   if(welcome){
     const jar=clayJar(2.65,-.7);jar.scale.setScalar(1.35);
     post(2.65,1.15,-.7,.19,.04,0x56bbdf);
     draw('table',6,.02,-.8);
     draw('bread',6,.86,-.8).scale.setScalar(.56);
     q.food=group(5.5,1,-.28);
     oval(0,0,0,.32,.13,.25,0x984422,q.food);
     for(let j=-2;j<=2;j++)oval(j*.09,.12,0,.08,.07,.08,gold,q.food);
     q.partnerX=-.75;
   }else{
     q.bundle=[-4,0,4].map(x=>{
       const head=draw('grain',x,0,.16);
       head.scale.setScalar(.48);
       return head;
     });
     q.drop=[0,0,0];q.reaped=0;
     q.basket=group(0,0,0);
     post(0,0,0,.32,.34,0xa36232,q.basket);
     post(0,.17,0,.37,.07,0xe6b366,q.basket);
   }
 }
 if(k==='barleyHome'){
   draw('house',5,0,-2);guest('Naomi',5);
   const sheaf=draw('grain',-5,0,-1);
   q.motion.push(()=>{if(q.turn)sheaf.position.x=people[0].x+.65;});
   start(point(-5,'Take home the barley','Ruth told Naomi the name of the man she had worked with.'),
    point(5,'Tell Naomi about Boaz','Naomi recognized a close relative who could redeem the family’s land. Ruth stayed through both harvests.'));
 }
 if(k==='jezebelThreat'){
   const messenger=actor('messenger',3,0x9b3d35);
   const letter=draw('scroll',2,.4,-.62);letter.scale.setScalar(.45);
   if(!people[1])actor('servant',-5,0x3d6751);
   start(point(2,'Hear what Jezebel sent','Jezebel threatened to kill Elijah by this time tomorrow. He fled for his life.',()=>{drift(messenger,12);letter.visible=false;}),
     point(-5,'Leave with your servant','They reached Beersheba in Judah.'));
 }
 if(k==='underTree'){
   tree(-3,-1);
   const messenger=actor('angel',2,white);
   const bread=oval(0,.31,-1,.52,.11,.32,0xe6ae68),jug=clayJar(.98,-1);
   messenger.rotation.y=-1.18;

   for(let i=-1;i<=1;i++)oval(i*.52,.1,-1,.31,.13,.39,0x82583e);
   q.motion.push(()=>{
     bread.visible=jug.visible=q.turn===1||q.turn===3;
     messenger.visible=q.turn===1||q.turn===3;
     pitch(people[0].m,q.turn===1||q.turn===3?.6:0);
   });
   start(point(-3,'Rest in the shade','An angel touched Elijah and told him to get up and eat. By his head were a cake baked on hot stones and a jar of water.'),
     point(0,'Eat and drink','Elijah ate, drank and lay down again.'),
     point(-3,'Lie down again','The angel of the LORD touched him a second time. The journey was too much for him. He needed to eat again.'),
     point(0,'Eat and drink again','Strengthened by that food, Elijah traveled forty days and forty nights to Horeb.'),
     point(5,'Reach Horeb','At the cave the LORD asked Elijah why he was there. Elijah said he alone was left and people wanted him dead. The LORD told him to stand on the mountain.'));
 }
 if(k==='caveVoice'){
   oval(-1,.34,-2,2.45,3.6,.48,0x312633);
   for(let i=0;i<=10;i++){
     const a=i*Math.PI/10;
     oval(-1+2.46*Math.cos(a),3.55*Math.sin(a),-1.6,.76,.91,.7,i%2?0x756057:0x645252);
   }
   const veil=group(0,0,0);
   oval(0,-.04,0,.4,.32,.22,0x746252,veil);
   for(const side of [-1,1])oval(.14*side,-.21,.04,.15,.39,.13,side<0?0x6f5a48:0x927353,veil).rotation.z=side*.4;
   q.motion.push(()=>veil.position.set(people[0].x+.16,1.29,people[0].m.position.z+.39));
   start(point(-1,'Listen at the entrance','“What doest thou here, Elijah?” (1 Kings 19:13)'),
     point(-1,'Answer as Elijah','Elijah said Israel had forsaken the covenant and killed the prophets. He thought he alone was left, and they wanted to kill him too.'),
     point(2,'Hear where to go','The LORD sent him back. He named Hazael for Syria, Jehu for Israel, and Elisha to succeed Elijah as prophet.'),
     point(5,'Set out again','Elijah was not alone. The LORD had kept seven thousand in Israel who had never bowed to Baal.'));
 }
 if(k==='callElisha'){
   for(let i=-3;i<=3;i++)box(i*2,.02,-1,.22,.05,5,0x915d39);
   const yoke=group(6.5,0,-1.5);
   for(const side of [-1,1]){
     const ox=api.animalMesh('ox');ox.rotation.y=1.12;ox.position.set(side*.57,0,side*.75);yoke.add(ox);
     cast.set('ox'+side,ox);
   }
   box(.5,1.15,-.33,.2,.14,2.56,wood,yoke).rotation.y=.52;
   const plowman=people[1]?null:actor('Elisha',4,0x3c6789);
   if(people[1])people[1].x=4;
   const cloak=group(0,0,0);
   for(let i=-2;i<=2;i++){
     const h=.62+.065*i;
     oval(.14*i,-.05*i,0,.135,h*.55,.1,i%2?0x7e624c:0x957451,cloak);
     box(.14*i,-.05*i-h*.42,.052,.14,.046,.07,0xd6ac6b,cloak);
   }
   q.motion.push(()=>{
     const receiver=people[1]?.m||plowman;
     const handoff=q.turn?(S.gentleMotion?1:Math.min(1,(q.toss||0)+q.delta*2.4)):0;
     q.toss=handoff;
     cloak.position.set(people[0].x+(receiver.position.x-people[0].x)*handoff,.76+.75*Math.sin(Math.PI*handoff),
       people[0].m.position.z+(receiver.position.z-people[0].m.position.z)*handoff+.36);
     cloak.rotation.z=.35*Math.sin(Math.PI*handoff);
   });
   start(point(3,'Cast the mantle over Elisha','Elisha left the oxen and ran after Elijah. He asked to kiss his father and mother goodbye.'),
     point(-3,'Walk on with Elisha','Elisha sacrificed his pair of oxen, cooked the meat with the plowing equipment and fed the people. Then he followed and served Elijah.',()=>{if(plowman)drift(plowman,-1);}));
 }
 if(k==='bethlehemWatch'){
   for(const x of [-5,-3,4])animal(group(x,0,-2),'sheep');
   angel(2);
   const host=[-8,-6,-4,-2,0,4,6,8].map(x=>{
     const messenger=angel(x);
     messenger.scale.setScalar(.63);
     messenger.position.z=-2.6;
     return messenger;
   });
   q.motion.push(t=>host.forEach((m,i)=>{
     m.visible=q.turn>=2;
     m.position.y=3.1+.42*(i%2)+(S.gentleMotion?0:.09*Math.sin(t*2+i));
   }));
   start(point(-2,'Listen to the angel','Angel: Do not be afraid! Today in David’s city a Savior has been born for you. He is Christ the Lord.'),
     point(1,'Listen for the sign','Angel: You will find a baby wrapped in cloths and lying in a manger.'),
     point(1,'Hear the heavenly host','A multitude praised God. Glory to God in the highest, and on earth peace, good will toward men.'),
     pair(5,'Go together to Bethlehem','The shepherds hurried to see what the Lord had told them.'));
 }
 if(k==='newsDoor'){
   draw('house',4,0,-2);const m=person('listener',5,0,-1,0x7f4365,true);
   start(choice(0,['A crown','A palace','A baby in a manger'],'What sign did you find','A baby wrapped in cloths, lying in a manger. The hearers marveled.',()=>drift(m,2,1.2)));
 }
 if(k==='missingName'){
   const doors=[-5,0,5].map((x,i)=>{
     draw('house',x,0,-3).scale.setScalar(.74);
     return person('widow'+i,x,0,-1.7,0x783857,true);
   });
   const meals=[-5,5,0].map(x=>draw('bread',x,.25,-.7));
   meals[2].visible=false;
   start(point(5,'Compare the three doors','Two families received bread. Look for the empty place between them.'),
     pair(0,'Add the overlooked household','Keep every household on the list as you share the food.',()=>{meals[2].visible=true;doors[1].rotation.y=0;}));
 }
 if(k==='councilReturn'){
   // The pictures belong to the readers. Stephen's testimony stays fixed.
   court();q.wideField=true;
   const memory=line.memory;
   const stars=memory==='abraham',grain=memory==='joseph';
   q.from=stars?-4:grain?4:0;
   q.to=-q.from;
   start(point(q.from,'Face the council',line.text));
   q.elders=[];
   for(const side of [-1,1])for(let i=0;i<3;i++){
     const elder=actor('council'+side+i,side*(5.8+i*1.45),[0x603953,0x395671,0x397667][i]);
     elder.rotation.y=-side*1.1;q.elders.push(elder);
   }
   q.paper=box(0,3.07,-1.6,.1,2.45,.12,stars?0x253856:0xffe5aa);
   q.rods=[-1,1].map(d=>{
     const rod=post(0,3.07,-1.45,.16,2.86,wood);
     if(!q.from){rod.rotation.z=Math.PI/2;rod.scale.y=8.6;}
     return rod;
   });
   q.art=[];
   for(let i=0;i<9;i++){
     const mark=group((i-4)*.84,3.04,-1.39);
     q.art.push(mark);
     if(stars){
       mark.position.y+=.63*Math.sin(i*2.6);
       for(let d=0;d<2;d++)box(0,0,0,.105,.55,.08,gold,mark).rotation.z=d*Math.PI/2;
       oval(0,0,0,.16,.16,.08,white,mark);
     }else if(grain){
       box(0,-.26,0,.07,1.34,.07,leaf,mark);
       for(let n=0;n<6;n++){
         const d=n%2?1:-1;
         oval(d*.13,n*.16-.19,0,.105,.23,.09,0xb86321,mark).rotation.z=-d*.65;
       }
     }else{
       const h=1.1-.13*Math.abs(i-4);
       oval(0,h-.98,0,.4,h,.11,0xc54220,mark);
       oval(0,h*.61-.98,.13,.24,h*.6,.08,0xffbb26,mark);
       box(0,-.57,.24,.09,.95,.08,wood,mark).rotation.z=(i%2?1:-1)*.6;
     }
   }
   q.showPage=()=>{
     const open=.025+.975*q.meter;
     const center=q.from*(1-open);
     q.paper.position.x=center;q.paper.scale.x=q.from?open*8:8;
     if(!q.from){q.paper.scale.y=2.45*open;q.paper.position.y=1.845+open*1.225;}
     q.rods.forEach((r,i)=>{
       r.position.x=center+(q.from?(i?4:-4)*open:0);
       if(!q.from)r.position.y=1.845+i*open*2.45;
     });
     q.art.forEach((m,i)=>{
       m.visible=q.from?(stars?i:8-i)<q.meter*9:q.meter>0;
       if(!q.from){m.scale.y=open;m.position.y=2.06+.98*open;}
     });
   };
   q.showPage();
   people[0].x=stars?-7:grain?7:-5;
   people.slice(1).forEach((a,i)=>a.x=(grain?-1:1)*[3.8,1.9,-1.9][i]);
 }
 if(k==='johnWeeps'){
   ledger(0);actor('elder',5,0x904752);
   q.until=2.5;q.waitLabel='Listen to the elder';
   q.motion.push(()=>pitch(people[0].m,age<2.5?.42:0));
   start(point(5,'Turn at the elder’s voice','John heard about a Lion. When he looked he saw a Lamb standing as though it had been killed.'));
 }

 if(k==='westbound'){
   // Jonah 1:1–3. The fare is part of the account. The dock exchange,
   // single coin and folding gangplank are staging for the game.
   water();
   const boat=sailboat(6.65,0),crew=people[1];
   const captain=crew?crew.m:actor('shipmaster',1.05,0x3d6573);
   if(crew)crew.x=1.05;
   captain.rotation.y=-1.12;
   for(let i=0;i<12;i++)box(-9+i,.055,.14,.94,.12,3.15,i%2?0xbf8050:0x965f40);
   for(const x of [-8,-4,2])post(x,.3,-1.28,.15,1.1,wood);
   box(6.9,.45,-.04,3.18,.31,1.94,wood);
   box(6.9,.575,.96,3.26,.12,.1,0xdca855);
   const plank=group(2.48,.17,.21);
   for(let i=0;i<7;i++)box(.25+i*.47,0,0,.45,.14,1.7,i%2?0xebbd7c:0xb17c4b,plank);
   for(const z of [-.72,.72])box(1.65,-.065,z,3.32,.1,.09,wood,plank);
   const coin=post(0,0,0,.22,.085,gold);coin.rotation.x=Math.PI/2;
   const tie=post(1.83,.38,.05,.105,.75,wood);
   const wheel=mesh('pierRope',()=>new T.TorusGeometry(.4,.066,6,20),gold,1.83,.91,.12);
   q.motion.push(t=>{
     const jonah=people[0];
     boat.rotation.z=.044*Math.sin(2*t);
     const paid=q.turn>=2;
     const f=paid?(S.gentleMotion?1:Math.min(1,(age-q.paidAt)*1.8)):0;
     const down=q.loweredAt==null?0:S.gentleMotion?1:Math.min(1,(age-q.loweredAt)*1.75);
     plank.rotation.z=(1-down)*1.13+.14;
     wheel.rotation.y=down*1.5;tie.visible=down<1;wheel.visible=down<1;
     coin.position.set((jonah.x+.5)*(1-f)+.67*f,.92+(S.gentleMotion?0:.61*Math.sin(Math.PI*f)),.9);
     coin.visible=q.turn===1||paid&&age-q.paidAt<.85;
     if(!crew)api.posePerson(captain,{dt:q.delta,talking:q.turn===1&&q.wait>0,expression:'listen'});
     captain.rotation.y=jonah.x<1?-1.15:1.15;
   });
   start(point(-1,'Jonah · Meet the captain','This ship was going to Tarshish. Nineveh was where God had sent Jonah.'),
     point(-1,'Pay the fare','Jonah paid the fare. In our game, lower the plank so he can board.',()=>{q.paidAt=age;}),
     point(6.5,'Board the ship','Jonah boarded the ship to flee from the LORD. The sailors set out for Tarshish.'));
 }
 if(k==='looseCargo'){
   water();clouds(0x3e425d,4);post(1,2.6,-2,.15,6,wood);
   const crates=[-3,1,4].map(x=>box(x,.45,0,1,.9,1,wood));
   q.hurdles=[];q.motion.push(t=>crates.forEach((m,i)=>{q.hurdles[i]=m.position.x=[-3,1,4][i]+1.05*Math.sin(t*2+i);m.rotation.z=.15*Math.sin(t*2);}));
   start(crossing(7,'Reach the far rail','The sailors were afraid. Each cried out to his god. They threw the cargo into the sea to lighten the ship.'));
 }
 if(k==='lots'){
   water();const boat=sailboat(1,.5);actor('sailorAtRail',5,0x296674);
   q.motion.push(t=>boat.rotation.z=.2*Math.sin(t*3));
   start(point(4,'Tell them why the sea rages','Jonah · I worship the LORD who made the sea and dry land. This storm is my fault. Throw me into the sea and it will calm down.'),
    effort(-4,'Row toward land','They rowed hard to get back to land. The storm grew even rougher. They begged the LORD not to hold them guilty.'));
 }
 if(k==='soundingsFish'){
   scene.background.setHex(0x09364e);sun.intensity=.6;
   for(let i=0;i<23;i++){
     const m=oval(i*.81-9,0,-1,.07,.08,.06,0x63d6e0);
     q.motion.push(t=>m.position.y=(i*1.37+t*1.4)%6);
   }
   const giant=window.SQ.riverFish(0x32819c,4.8);
   stage.add(giant);
   q.motion.push(t=>{giant.position.set(-4+Math.min(t*2,11),3.64+.35*Math.sin(t),-3);});
   for(let i=0;i<8;i++){
     const fish=window.SQ.riverFish(i%2?0xff9c57:0x57bda6,.66);
     stage.add(fish);fish.rotation.y=Math.PI;
     q.motion.push(t=>fish.position.set(10-(i*3.1+t*1.9)%20,1.15+i%3*.36+.24*Math.sin(t+i),-2));
   }
   for(let j=0;j<14;j++)draw('reeds',j*1.39-9,0,-1.83).scale.setScalar(.42+(j%4)*.21);
   q.current=true;q.hurdles=[-3,2,5];
   for(const x of q.hurdles)for(let j=-1;j<=1;j++)oval(x+j*.21,.27,0,.14,.43-.12*Math.abs(j),.19,0xe1736e).rotation.z=-j*.46;
   start(crossing(8,'Hop through the current','The deep closed around Jonah. Our underwater route pictures his prayer. Only God rescued him.'));
 }
 if(k==='fishPrayer'){
   for(let i=-5;i<=5;i++)oval(i*1.7,4.9+Math.cos(i*.5),-2,1,1.3,.8,0x834452);
   const light=box(5,2.5,-2,.1,5,.12,0xffdc95);
   start(point(-3,'Remember sinking','Jonah thought he was cut off. Yet he looked again toward God’s holy temple.'),
    harmony(0,'Join the thanksgiving','As his life ebbed away Jonah remembered the LORD. His prayer reached God.',()=>light.scale.x=17),
    point(5,'Hear the rescue','Salvation belongs to the LORD. God commanded the fish to release Jonah on dry land. The ride ahead is just for our game.'));
 }
 if(k==='secondCall'){
   water();draw('fish',-6,-.32,-2);skyline(5);arch(6,wood);
   start(street([-4,0,3],6,'Take the road toward Nineveh','This time Jonah obeyed. Ahead lay a great city. What would the people do when they heard the warning?'));
 }
 if(k==='hotHill'){
   skyline(10);const shelter=draw('tent',3,0,-1);const sprout=group(3,0,-1);
   post(0,1.5,0,.12,3,wood,sprout);
   for(let i=-4;i<=4;i++)oval(i*.48,3.35-.06*i*i,0,.8,.42,.67,0x47864c,sprout);
   shelter.visible=sprout.visible=false;
   start(effort(3,'Raise a shelter east of the city','Jonah sat outside to see what would happen to Nineveh.',()=>shelter.visible=true),
    point(3,'Wait in the heat','God provided a plant to shade Jonah’s head. What a relief!',()=>sprout.visible=true));
 }
 if(k==='wither'){
   post(0,1.6,-1,.13,3.2,wood);const leaves=Array.from({length:9},(_,i)=>oval(i*.58-2.32,3.3,-1,.81,.47,.76,0x659c49));
   const worm=group(-3,.25,-.5);for(let i=0;i<6;i++)oval(i*.13,.07*Math.sin(i),0,.12,.115,.105,0xb54832,worm);
   q.motion.push(t=>{worm.position.x=Math.min(-.6,-3+1.5*t);if(q.turn)leaves.forEach((m,i)=>{m.position.y=Math.max(.18,m.position.y-(S.gentleMotion?4:q.delta*(2+i*.31)));m.rotation.z=i;});});
   start(point(0,'Look at the plant','The plant withered. When the sun rose God sent a scorching east wind.',()=>{sun.intensity=1.62;roadDust();}),
    point(5,'Leave the withered shade','The sun beat on my head. I felt faint. I was so angry I wanted to die.'));
 }
 if(k==='cityView'){
   skyline(16);choir(9);draw('sheep',5,0,-.4);draw('sheep',6,0,-.4);
   start(point(-3,'Look at the families','Nineveh held more than 120,000 people who could not tell their right hand from their left, and many animals.'),
    point(3,'Hear God’s question','Should God not have pity on that great city? The book ends with the question. Whom do you find hard to care about?'));
 }
 if(k==='prayerRoad'){
   // Acts 16:16–19. Paul addresses the spirit, never the girl as an enemy.
   arch(6,wood);
   const girl=person('enslaved',-8,0,-1.6,0x487487,true,.85);
   const owners=[actor('ownerLeft',-6,0x773442),actor('ownerRight',-4,0x835438)];
   const companion=people.length===1?actor('Silas',-6,0x316e73):null;
   const income=group(-5,0,-.48);
   for(let i=0;i<5;i++)post(0,.12+i*.095,0,.28,.085,gold,income);
   const road=group(0,0,0);
   q.hurdles=[-2,3];
   for(const x of q.hurdles){
     box(x,.27,0,.64,.54,2.56,0xbe8556,road);
     box(x,.56,0,.68,.06,2.6,white,road);
   }
   const clear=q.clearRoad=()=>{
     q.hurdles=null;road.visible=false;
     for(const a of people){a.h=0;a.v=0;a.m.position.y=0;}
   };
   q.motion.push(()=>{
     const paul=people[0];
     if(companion){
       companion.position.x=paul.x+1.43;
       companion.position.y=paul.h;
       companion.rotation.y=q.turn?-1.1:1.1;
     }
     girl.position.x=q.turn?0:Math.min(0,paul.x-1.75);
     girl.rotation.y=1.12;
     api.posePerson(girl,{dt:q.delta,talking:q.turn===1&&q.wait>0,expression:q.turn>=2?'calm':'listen'});
     income.visible=q.turn<2;
     if(q.turn===3){
       const f=S.gentleMotion?1:Math.min(1,(age-q.seizedAt)*1.7);
       owners.forEach((m,i)=>{
         m.position.x=(-6+2*i)*(1-f)+(i?4.6:1.1)*f;
         m.position.z=-1.15+f*.68;
         m.rotation.y=i?-1.15:1.15;
       });
     }
   });
   start(station(6,'Paul · Reach the arch','She kept calling out that these men were servants of the Most High God. Paul was deeply troubled.',clear,'trail'),
     point(2,'Turn back · Speak to the spirit','Paul commanded the spirit in the name of Jesus Christ to leave her. It left that very hour.'),
     point(2,'See the owners’ response','When the owners saw their hope of profit was gone, they seized Paul and Silas.',()=>{q.seizedAt=age;}));
 }
 if(k==='angryOwners'){
   const magistrate=actor('magistrate',6,0x792d47,1.14);
   const accusers=[actor('ownerLeft',-5,0x773442),actor('ownerRight',-1,0x835438)];
   const cell=group(-5,0,-2.3);
   box(0,1.72,0,6,3.44,.25,0x242841,cell);
   for(const x of [-3,3])box(x,1.72,.16,.32,3.44,.34,0x776874,cell);
   box(0,3.5,.16,6.4,.38,.4,0x776874,cell);
   const bars=group(0,0,3.8,cell);
   for(let i=-4;i<=4;i++)post(.66*i,1.6,0,.058,3.2,0x40445b,bars);
   box(0,.55,0,6,.14,.12,wood,bars);
   cell.visible=false;
   const partner=people.length===1?actor('Silas',-6,0x316e73):null;
   q.motion.push(()=>{
     if(partner)partner.position.x=people[0].x+1.25;
     magistrate.rotation.y=-1.2;
     if(q.turn>=2){
       cell.visible=true;
       accusers.forEach(m=>m.visible=false);
       bars.position.y=q.turn===2?3.5:S.gentleMotion?0:Math.max(0,3.5-(age-q.lockedAt)*6);
     }
   });
   start(point(-3,'Face the accusers','The crowd joined the attack. The magistrates ordered Paul and Silas stripped and beaten with rods.'),
     point(4,'Hear the prison order','After many blows the jailer was ordered to guard them closely.',()=>{
       scene.background.setHex(0x201e34);sun.intensity=.48;
     }),
     point(-5,'Go to the inner prison','The jailer put them in the inner prison and fastened their feet in the stocks.',()=>{q.lockedAt=age;}));
 }
 if(k==='callJailer'){
   for(const side of [-1,1])for(let j=0;j<4;j++)post(side*(5+j),2,-2,.11,4,wood);
   const guard=guest('Jailer',5,0x166534);
   guest('Silas',-5,0x345778);
   const men=[-6,-4,-2].map((x,i)=>actor('waiting'+i,x,[0x566379,0xb37639,0x845069][i],.85));
   men.forEach(m=>m.position.z=-1.55);
   const lamp=group(4,1,-.9);
   oval(0,0,0,.46,.2,.29,wood,lamp);
   oval(.2,.34,0,.15,.31,.13,gold,lamp);
   lamp.visible=false;
   start(point(-3,'Shout as Paul','Paul: Don’t hurt yourself! We are all here!',()=>{
       men.forEach((m,i)=>drift(m,i*1.6-2,1.1));
       if(guard)guard.rotation.y=-1;
     }),
     point(4,'Bring a light','The jailer called for lights and rushed in.',()=>{
       lamp.visible=true;scene.background.setHex(0x594236);
       if(guard)drift(guard,1.3,1);
     }),
     point(0,'Meet at the open doors','Trembling, the jailer fell before Paul and Silas.',()=>pitch(guard,.75)));
   return;
 }
 if(k==='midnightSong'||k==='timbrels'){
   const night=k==='midnightSong';
   const gates=[];
   if(night)for(let i=-4;i<=4;i++)gates.push(post(i*1.9,2,-2,.12,4,wood));
   else{water();choir(7);}
   const rings=[-4,0,4].map(x=>band(x,2.7,gold));
   if(night)q.motion.push(()=>{
     if(q.untilQuake&&age>=q.untilQuake){
       q.untilQuake=0;q.shake=age;
       gates.forEach((m,j)=>drift(m,j<4?-10:10,1.3));
     }
   });
   const tune=night?[0,2,1]:[1,2,0];
   if(night){
     q.hymn={tune,rings,heard:-1,echoes:0,voices:new Set()};
     q.motion.push(()=>{
       const h=q.hymn;
       if(!h.reply||age<h.reply)return;
       h.reply=0;
       api.bell?.(h.tune[h.heard]);
       rings[h.heard].scale.setScalar(1);
     });
   }
   start(...[-4,0,4].map((x,i)=>pulse(x,['Listen and answer','Echo the rhythm','Join the last phrase'][i],(night?
    ['The prisoners heard the singing.','Paul and Silas prayed even in chains.','Suddenly a great earthquake shook the foundations. Every door opened and everyone’s bonds came loose.']:
    ['The LORD had delivered them from Pharaoh’s army.','Israel sang of God’s strength and salvation.','Miriam answered the singers with her timbrel. The people praised the LORD.'])[i],()=>{
       if(!night)api.bell?.(tune[i]);
       else q.hymn.reply=0;
       rings[i].position.y=3.6;
       if(night&&i===2){q.untilQuake=age+1.45;}
    })));
 }
 if(k==='householdWater'){
   water();feast(5);guest('Paul',-4);guest('Silas',-2);
   start(point(-3,'Gather at the water','The jailer and his whole household were baptized at once.'),
    pair(5,'Share the meal','He brought them into his house, set food before them and rejoiced with his family because he believed in God.'));
 }
 if(k==='publicRelease'){
   court();const officers=[actor('officer',4,0x722c38),actor('officer2',6,0x722c38)];
   start(point(-3,'Listen to Paul','They had beaten Roman citizens publicly without a trial. Paul insisted the magistrates come themselves.',()=>officers.forEach((m,i)=>drift(m,i-2))),
    point(1,'Stand with the prisoners','The frightened magistrates came and appealed to them. They led them out and asked them to leave the city.'),
    point(6,'Return to Lydia’s house','Paul and Silas saw the believers there and encouraged them before leaving.'));
 }
 if(k==='queenCrown'){
   court();actor('king',3,0x684078);
   // A raised back and jewel-tipped posts make the royal seat legible from the couch.
   box(3,1.46,-2.43,2.04,2.94,.3,0x662447);
   oval(3,2.81,-2.43,1.02,.83,.17,0x662447);
   for(const side of [-1,1]){
     post(3+side,1.52,-2.22,.089,3.08,gold);
     oval(3+side,3.11,-2.22,.145,.19,.145,gold);
     box(3+side*.84,.59,-1.99,.28,1.18,.78,0x874325);
     box(3+side*.84,1.17,-1.99,.34,.14,.84,gold);
   }
   box(3,.37,-2,1.88,.42,.68,0xaf3858);
   const crown=group(3,2.32,-1);
   post(0,0,0,.41,.17,gold,crown);
   for(let i=0;i<8;i++){
     const a=Math.PI*i/4;
     mesh('tiara',()=>new T.ConeGeometry(.156,.29,5),gold,.31*Math.cos(a),.19,.31*Math.sin(a),crown);
   }
   oval(0,.02,.405,.09,.12,.052,0x16b5c2,crown);
   q.motion.push(()=>{if(q.turn)crown.position.set(people[0].x,1.68,people[0].m.position.z);});
   start(point(3,'Approach the king','The king loved Esther more than all the other women. He placed the royal crown on her head.'),
    point(-2,'Hear the proclamation','Esther was queen in place of Vashti. The king held a great feast in her honor.'));
 }
 if(k==='gateMessage'){
   arch(-4,wood);
   const cousin=actor('Mordecai',-7,0x655749);
   cousin.rotation.y=1.07;
   const queen=person('play-Esther',7,0,-1.15,0x732e64,true);
   post(0,1.58,0,.28,.17,gold,queen);
   const decree=ledger(-6);
   decree.scale.setScalar(.54);
   obstacles([-1.9,1.9]);
   let courier;
   q.motion.push(()=>{
     if(!q.turn)return;
     const inHand=q.turn===1;
     // A sibling taking the next stretch receives the copy as they pass.
     if(inHand)for(const a of people){
       if(a.x>courier.x+.18&&a.x-courier.x<1.5)courier=a;
     }
     decree.position.set(inHand?courier.x+.45:6.56,inHand?courier.h+1.12:1.08,inHand?courier.m.position.z+.32:-.65);
     decree.rotation.z=inHand?-.27:0;
   });
   start(point(-5.5,'Take the decree from Mordecai','Mordecai · Show Esther this order. Ask her to beg the king for our lives.',a=>{courier=a;}),
     point(5.5,'Show Esther the death order','Esther · I haven’t been called for thirty days. If I go in, I could die unless the king holds out his golden scepter.'),
     point(-5.5,'Tell Mordecai what Esther fears','Mordecai · Even in the palace, you won’t escape. Who knows if you became queen for a time like this?'));
 }
 if(k==='gatePlot'){
   arch(-3,wood);actor('Bigthan',-5,wood);actor('Teresh',-2,wood);const page=ledger(6);page.visible=false;
   start(point(-4,'Listen at the gate','Mordecai told Queen Esther. She reported the danger in Mordecai’s name.'),
    pair(4,'Pass the warning','The plot was investigated and proved true. Both officers were hanged.'),
    point(6,'Remember the red seal','The report was written in the royal chronicles before the king. Remember the seal.',()=>page.visible=true));
 }
 if(k==='bowOrder'){
   arch(0,wood);const servants=Array.from({length:5},(_,i)=>actor('servant'+i,i*3-6,0x7d6857));
   const official=actor('Haman',5,0x70354e);
   start(point(-4,'Watch the servants','They asked Mordecai day after day why he would not bow. He had told them he was a Jew.',()=>servants.forEach(m=>pitch(m,.78))),
    point(2,'Hear the danger','Haman was furious. He decided to destroy all Mordecai’s people throughout the kingdom.',()=>drift(official,-2)));
 }
 if(k==='forgottenRecord'){
   court();ledger(-5);draw('scroll',0,0,-1);draw('scroll',5,0,-1);
   start(choice(-5,['The king’s gate','The royal feast','A new tax'],'Which record bears Mordecai’s name','The entry named Mordecai. The king asked Haman how to honor a man who pleased him.'));
 }
 if(k==='horseParade'){
   skyline(10);const horse=group(0,0,0);
   const mount=api.animalMesh('horse');horse.add(mount);mount.rotation.y=-Math.PI/2;
   const legs=mount.children.filter(m=>m.name==='leg');
   q.motion.push(t=>legs.forEach(m=>m.rotation.x=.26*Math.sin(people[0].x*3+m.userData.phase)));
   box(0,1.27,0,1.04,.2,1.01,0x922058,horse);
   for(const side of [-1,1])box(0,1.16,side*.49,1,.07,.055,gold,horse);
   const haman=actor('Haman',-5,0x70354e);
   q.mount=horse;q.procession=true;
   const cap=post(0,0,0,.4,.18,0x70354e);
   const spectators=Array.from({length:6},(_,i)=>actor('witness'+i,2.7*i-6.75,[0x3a627d,0xc58b46,0x873646][i%3],.83));
   q.motion.push(()=>{spectators.forEach(m=>{m.rotation.y=people[0].x>m.position.x?.76:-.76;});
     haman.position.x=people[0].x+2.28;cap.position.set(haman.position.x,1.66,-1.15);horse.rotation.y=Math.PI;horse.position.set(people[0].x,0,people[0].m.position.z);});
   start(crossing(7,'Ride through the city','Haman proclaimed the king’s honor for Mordecai. Mordecai went back to the gate. Haman hurried home in grief.'));
 }
 if(k==='dustCloud'){
   roadDust();
   for(let i=0;i<5;i++){const cart=group(0,0,-2);
    const steed=api.animalMesh('horse');steed.scale.setScalar(.83);steed.position.x=-1.34;steed.rotation.y=-Math.PI/2;cart.add(steed);
    box(0,1,0,1.39,.75,.8,0x99502c,cart);
    for(const s of [-1,1])oval(.52*s,.49,.44,.45,.45,.13,gold,cart);
    q.motion.push(t=>cart.position.x=8-i*3.4-Math.min(t*1.4,4));}
   start(street([-2,2],6,'Reach the lookout','The Israelites saw the Egyptians marching after them. They were terrified.'));
 }
 if(k==='nightWatch'){
   water(-4);fire(-6);clouds(0xc8cadc,3);
   const parent=actor('frightenedParent',-3,0x0e7490);
   const child=person('frightenedChild',-1.8,0,-1.15,0xca8a04,true,.68);
   start(point(-4,'Answer the people as Moses','Moses: Don’t be afraid. Stand firm and see how the LORD will save you today. The LORD will fight for you.',()=>{
      parent.rotation.y=child.rotation.y=-1.2;
   }),pair(-4,'Gather beside the pillar','The angel of God and the pillar of cloud moved from ahead of the people to behind them.'),
    point(4,'Watch the night fall','The cloud brought darkness to one side and light to the other. The armies remained apart.'));
 }
 if(k==='eastWind'){
   water();q.current=true;
   const skyBand=box(0,2,-4,27,4,1,0x335273);
   q.motion.push(t=>{skyBand.position.y=2-Math.min(4,t*.85);sun.intensity=.57+Math.min(.57,t*.13);});
   for(let j=0;j<36;j++){const streak=box(0,.42+j%8*.41,-1,.94,.042,.063,white);
    q.motion.push(t=>streak.position.x=9-(t*7+j*2.33)%18);}
   start(pair(4,'Walk against the wind','The LORD made a way through the sea. It was God who parted the water.'));
 }
 if(k==='brickKiln'||k==='silentCrane'){
   skyline(9);tower();const load=group(0,.4,-1);
   for(let j=0;j<4;j++)box(j*.63-.95,.21,-1,.57,.37,.55,0xac5f3b,load);
   post(-4,3,-2,.19,6,wood);box(-1,5.6,-2,8,.25,.34,wood);
   const cable=box(0,3,-2,.08,5,.1,wood);
   q.motion.push(()=>{const lift=k==='silentCrane'?2.6:q.turn?4:4*q.meter;load.position.y=.4+lift;cable.scale.y=5-lift;cable.position.y=3+lift/2;});
   if(k==='brickKiln')start(effort(-4,'Haul the rope','The load rose above the rooftops. Together the people could do much.'),point(4,'Look at the city','They wanted a name for themselves. Climb the scaffolds to see their unfinished work.'));
   else start(point(4,'Hear the call','No one understood the order. The load hung still. The workers left the tower.'));
 }
 if(k==='pictureSigns'){
   draw('bread',-5,0,-1);draw('house',5,0,-1);draw('sheep',0,0,-1);
   const sign=draw('house',0,3,-1);sign.scale.setScalar(.56);
   start(station(5,'Match the picture above','Families headed away from the tower. Use the outside scaffolds to get down.',null,'match'));
   q.answers=['Bread','House','Sheep'];
 }
 if(k==='roadsApart'){
   tower();const travelers=Array.from({length:6},(_,i)=>actor('traveler'+i,i*.4-1,0x803345+i*0x091b07));
   start(point(0,'Look back at Babel','The city stood unfinished. Families went their separate ways.',()=>travelers.forEach((m,i)=>drift(m,i%2?6+i*.48:-6-i*.48,.55))));
 }
 if(k==='crewWatch'){
   water();clouds(0x344663,5);const boat=sailboat(0,1);
   q.jobs=[[-6,'Warn the soldiers'],[-2,'Watch the depth'],[2,'Guard the ropes'],[6,'Point to land']];
   q.lamps=q.jobs.map(([x],i)=>{
     const g=group(x,0,-.82);post(0,.86,0,.07,1.7,wood,g);
     const flame=oval(0,1.85,0,.19,.31,.19,gold,g);flame.visible=false;
     return flame;
   });
   q.motion.push(t=>{boat.rotation.z=.23*Math.sin(t*2)*(1-q.meter);});
   start(station(-6,'Choose a post','Together you have traced what happened aboard the ship. Paul told them to take courage. No life would be lost.',null,'crew'));
 }
 if(k==='breadAtSea'){
   water();clouds(0x435069,4);
   const loaf=draw('bread',-3,.85,.4);
   const gathering=[1,3,5].map((x,i)=>person('sailor'+i,x,0,-1.4,[0x4c6643,0x864262,0x70502f][i]));
   const pieces=gathering.map((m,i)=>draw('bread',1+2*i,.67,-.6));
   pieces.forEach(m=>m.scale.setScalar(.52));
   q.motion.push(()=>{
     loaf.visible=q.turn<2;
     if(q.turn===1)loaf.position.x=people[0].x+.5;
     pieces.forEach(m=>m.visible=q.turn>=2);
   });
   start(point(-3,'Give thanks to God','Paul thanked God for the bread in front of them all.'),
     point(.25,'Break the bread and eat','The others took courage and ate too. Then they threw the wheat into the sea to lighten the ship.'));
 }
 if(k==='islandFire'){
   water(-4);clouds(0x555c70,4);
   fire(2.3);
   if(!people[1])actor('Islander',4,0x39694a);
   const snake=group(0,0,.65);
   for(let i=0;i<11;i++)oval(i*.095,Math.sin(i*.7)*.115,0,i?.081:.14,i?.08:.12,.08,0x44572c,snake);
   oval(0,.03,.08,.024,.024,.016,black,snake);
   let release=0;
   q.motion.push(()=>{
     const t=release?Math.min(1,(age-release)/.6):0;
     snake.position.x=(people[0].x+.47)*(1-t)+2.3*t;
     snake.position.y=.93-.8*t+(S.gentleMotion?0:Math.sin(t*Math.PI)*.66);
     snake.visible=t<1;
   });
   start(point(1,'Shake the viper into the fire','Paul shook it off into the fire. He suffered no harm.',()=>{release=age;}),
     point(-3,'Stand with the islanders','They had expected Paul to die. After a long wait they saw he was unharmed and wrongly thought he was a god.'));
 }
 if(k==='driftingBoat'){
   water();clouds(0x373950,4);const boat=sailboat(0,.43);
   const ties=[-3,3].map(x=>box(x,1.8,-2,.09,3.5,.12,white));
   const officer=actor('Centurion',-1.35,0x9d3932);
   q.motion.push(()=>{if(q.turn)officer.position.x=Math.min(1.55,officer.position.x+q.delta*2.2);});
   start(pair(-3,'Warn the soldiers','Paul said they could not be saved unless the sailors stayed on the ship.'),
    effort(3,'Let the small boat go','The soldiers cut the ropes and let the boat fall away. The sailors stayed.',()=>{ties.forEach(m=>m.visible=false);drift(boat,-14,.52);}));
 }
 if(k==='centurion'){
   water();actor('centurion',3,0x9d3932);const wreck=sailboat(-4,.2);wreck.rotation.z=-.35;
   start(point(3,'Hear the centurion','He stopped the soldiers from carrying out their plan. The prisoners would live.'),
    point(-4,'Look for the shore','Those who could swim were to go first. Everyone else could use whatever floated.'));
 }
 if(k==='surf'){
   water();q.surf=true;
   const wreck=sailboat(-6,1);wreck.rotation.z=-.47;
   for(const side of [-1,1])box(8*side,.11,0,4,.48,3.25,side<0?wood:0xe0b273);
   for(let i=0;i<9;i++)box(i*1.45-5.8,.065,1.25,.96,.08,.23,0xcef0f3);
   for(const x of [-4,0,4])box(x,.18,0,2.42,.3,1.6,wood);
   for(let i=0;i<10;i++){const crest=oval(i*2-9,.1,.42,1.12,.24,.44,0x74cddd);q.motion.push(t=>crest.position.y=.16+.14*Math.sin(3*t+i));}
   start(crossing(8,'Reach the beach','The surf took them toward shore. Cross the broken ship in the bay to see who arrived.'));
 }
 if(k==='handsAtSunset'){
   start(point(2,'Reach the top of the hill',''));
   q.stone=oval(-4,.29,.2,.84,.46,.69,0x787380);
   q.light=oval(-4,5.3,-6,1.05,1.05,.94,0xffca66);
   q.friends=[people[1]?.m||actor('Aaron',-7,0x275a62),people[2]?.m||actor('Hur',-8,0x935232)];
   q.staff=post(2,1,0,.055,1.65,wood);
   q.lifts=[0,0];q.steady=[0,0];
   q.joshua=people[3]?.m||actor('Joshua',-5,0x244a7a,.92);
   q.joshua.position.z=-2.4;
   q.joshua.name='Joshua';
   q.friends[0].name='Aaron';q.friends[1].name='Hur';
   q.joshuaX=-5.3;
   q.front=0;
   q.contact=new T.Vector3();
   q.down=new T.Vector3(0,-1,0);
   // The two formations move as the tide turns. Keep them behind the hill.
   const sword=group(0,0,0,q.joshua.userData.storyActor.hands[1]);
   box(0,0,.13,.09,.09,.38,wood,sword);
   box(0,0,.26,.07,.37,.07,gold,sword);
   box(0,0,.67,.065,.13,.77,0xd3e0f3,sword);
   const altar=q.altar=group(5.2,0,.14);
   altar.visible=false;
   for(let r=0;r<3;r++)for(let i=0;i<3;i++)
     oval((i-1)*.62+(r%2)*.12,.18+.32*r,0,.42,.24,.46,(i+r)%2?0x706359:0x957a63,altar);
   q.cues=[-1,1].map(d=>oval(2+1.09*d,.05,.48,.56,.04,.37,gold));
   for(let i=0;i<12;i++){
     const groupA=i<6,soldier=group(-5+i*.88,.02,-4.3-(i%3)*.48);
     post(0,.38,0,.25,.72,groupA?0x386999:0x903832,soldier);
     oval(0,.92,0,.2,.21,.2,0xaa6844,soldier);
     oval(0,1.04,0,.23,.14,.225,0x66503f,soldier);
     const d=groupA?1:-1;
     oval(d*.17,.92,.11,.026,.028,.026,black,soldier);
     oval(-.07,.5,.26,.26,.34,.065,groupA?0x283c57:0x823d26,soldier);
     oval(-.07,.5,.32,.09,.095,.041,0xc59345,soldier);
     box(.23*d,.8,0,.04,1.5,.04,wood,soldier).rotation.z=-d*.21;
     q.motion.push(t=>{
       const offset=groupA?0:.62+Math.max(0,q.meter-.8)*6;
       soldier.position.x=-8.8+i*.66+offset+q.front+.07*Math.sin(t*3+i);
     });
   }
   for(let j=1;j<people.length;j++)people[j].x=-5.7-j*.69;
 }
 if(k==='warningArrows'){
   start(point(5,'Hide beside the stone',''));
   // The boy never learns what the signal means. He leaves before the friends meet.
   oval(5,.72,.92,1.26,1.43,.85,0x716654);
   for(let i=0;i<13;i++)oval(4+Math.sin(i*3)*1.42,.24,1.42+Math.cos(i*2)*.43,.21,.3,.23,leaf);
   const archer=people[1],lad=people[2];
   q.friend=archer?.m||actor('Jonathan',-5,0x265e79);
   q.lad=lad?.m||person('arrowBoy',-1,0,.48,0x50895a,false,.72);
   if(archer)archer.x=-5;
   if(lad)lad.x=-1;
   q.bow=group(-4.48,1.14,0);
   for(let j=-3;j<=3;j++){
     const piece=box(.23*Math.cos(j*.42),j*.16,0,.072,.22,.09,wood,q.bow);
     piece.rotation.z=j*.17;
   }
   box(.03,0,0,.022,1.04,.035,white,q.bow);
   q.arrow=group(-4.44,1.1,.12);
   box(0,0,0,1.14,.06,.06,wood,q.arrow);
   box(.55,0,0,.18,.18,.08,0x58616a,q.arrow).rotation.z=.79;
   box(-.52,0,0,.18,.14,.06,white,q.arrow);
   q.range=box(2.36,.055,0,2.2,.06,1.3,0x5dcfac);q.range.visible=false;
   q.marker=post(0,.1,0,.16,.22,gold);q.marker.visible=false;
   q.ladX=-1;q.friendX=-5;q.wideField=true;
 }
 if(k==='caveShadows'){
   for(const x of [-5,0,5])oval(x,1,-2,1.3,1.69,1,0x534448);
   const watch=actor('watchman',-3,0x853425),torch=oval(0,2,-.85,.21,.38,.2,0xffbb56);
   q.guard=watch;
   q.motion.push(t=>{watch.position.x=S.gentleMotion?-7:6*Math.sin(1.54*t);torch.position.x=watch.position.x+.41;});
   start(station(5,'Wait for the torch to pass','Saul was coming. Keep quiet and help David’s men reach the shelter.',null,'watchGuard'));
 }
 const kingSaul=x=>{
   const m=actor('Saul',x,0x6e567f);
   const band=group(x,1.58,-1.15);
   post(0,0,0,.41,.13,gold,band);
   for(let i=-2;i<=2;i++)box(.15*i,.09,.27,.07,i%2?.17:.28,.08,gold,band);
   q.motion.push(()=>band.position.x=m.position.x);
   return m;
 };
 if(k==='eldersAtDusk'){
   const elders=[actor('elder1',3,0x6e4636),actor('elder2',4.5,0x437960)];
   draw('gate',-2,0,-1.7);
   start(point(2,'Gather the elders','Moses told them to dip hyssop in the lamb’s blood and mark the two doorposts and the beam above.'),
     point(-2,'Point out the doorway','No one was to go outside until morning. When the LORD saw the blood he would pass over that door.'),
     point(2,'Watch the elders bow','The people bowed and worshiped. Then they did as the LORD had commanded Moses and Aaron.',()=>elders.forEach(m=>pitch(m,.65))));
 }
 if(k==='passoverQuestion'){
   passoverTable(0);
   if(people[1])people[1].x=3;
   else person('motherAtSupper',3,0,-1,0x923a57,true);
   start(point(1,'Ask your family','“What mean ye by this service?” (Exodus 12:26)'),
     point(1,'Hear the answer','It is the LORD’s Passover. He struck Egypt but passed over the houses of the Israelites and spared our households. (Exodus 12:27, retold)'));
 }
 if(k==='spareSaul'){
   const king=kingSaul(5),men=[actor('man1',-3,0x615239),actor('man2',-4,0x405b79)];
   q.motion.push(()=>{
     for(const [i,m] of men.entries()){
       const target=q.stopMen?-5-i:Math.min(-1-i,people[0].x+5-i);
       m.position.x+= (target-m.position.x)*(S.gentleMotion?1:Math.min(1,q.delta*3));
       m.rotation.y=q.stopMen?-1.25:1.25;
     }
   });
   start(point(1,'Step into their path','David: “The LORD forbid that I should do this thing unto my master, the LORD’s anointed” (1 Samuel 24:6).',()=>{people[0].m.rotation.y=-1.25;}),
     point(-2,'Send your men back','David held his men back. He would not let them attack Saul.',()=>{q.stopMen=true;}),
     point(1,'Let the king go','Saul got up and went on his way. David followed him out.',()=>drift(king,12)));
 }
 if(k==='robeProof'){
   const king=kingSaul(5);
   start(point(-3,'Lift the corner of the robe','David showed Saul the cloth. He could have killed him, yet he had spared him.'),
    point(2,'Appeal to the LORD','David asked the LORD to judge between them. He refused to take revenge.',()=>pitch(king,.5)),
    point(2,'Hear Saul’s answer','Saul: “Is this thy voice, my son David?” (1 Samuel 24:16). Saul wept.'));
 }
 if(k==='familyOath'){
   const king=kingSaul(4);draw('tent',-5,0,-2);
   start(point(4,'Hear Saul’s plea','Saul asked David to swear by the LORD that he would not destroy his descendants or wipe out his family name.'),
    point(0,'Remember the oath','David swore it. Saul went home. David and his men went back to their stronghold.',()=>drift(king,12)),
    point(-5,'Return to the stronghold','David showed mercy and still went back to safety.'));
 }
 function lunchTray(){
   const tray=group(0,0,0);
   box(0,0,0,1.7,.09,.85,wood,tray);
   for(let i=0;i<5;i++)oval((i-2)*.31,.16,-.17,.15,.14,.19,0xeeb257,tray);
   for(const x of [-.41,.41]){
     oval(x,.14,.2,.27,.105,.12,0x70b3c2,tray);
     oval(x-.26,.14,.2,.08,.15,.05,0x408397,tray);
     oval(x+.16,.17,.3,.025,.025,.025,black,tray);
   }
   return tray;
 }
 if(k==='coinTest'){
   // John 6:5–9. The coins illustrate Philip's estimate. No bread is bought.
   q.master=teacher(-5.6);q.master.rotation.y=1.1;
   const child=person('lunchChild',7.5,0,-.86,0x387659,true,.68);
   const andrew=people.length===1?actor('Andrew',5.3,0x0e7490):null;
   const rows=[];
   for(let j=0;j<10;j++){
     const x=-2.8+j*.82;
     const listener=person('hillListener'+j,x,0,-2.4,[0x765483,0x997335,0x297477][j%3],j%2===0,.8);
     listener.rotation.y=-.56;
     const coin=post(x,.15,.95,.21,.085,gold);coin.visible=false;
     rows.push(coin);
   }
   const tray=lunchTray();tray.scale.setScalar(.85);
   tray.position.set(6.56,.49,-.24);
   q.motion.push(()=>{
     const count=q.turn===1?Math.min(10,Math.max(0,Math.floor((people[0].x+2.8)/.62)+1)):0;
     rows.forEach((coin,i)=>coin.visible=i<count);
     tray.position.y=q.foundLunch||q.turn>=2?.78:.49;
     child.rotation.y=-1.1;
     if(andrew)andrew.rotation.y=q.turn>=2?-1.1:1.1;
     if(q.turn===1&&!q.wait)$('div').textContent='In our game each coin stands for 20 denarii. '+count*20+' of 200'+
       (q.foundLunch?' · Andrew found the boy!':people[1]?' · Andrew, go right to the boy.':'');
   });
   start(point(-4,'Meet Jesus as Philip','Jesus: Where shall we buy bread for these people?'),
     point(4.4,'Walk past the crowd to count the cost','Philip: Even two hundred denarii would not buy enough for each person to have a little!'),
     point(6,'See the boy’s lunch','Andrew: Here is a boy with five barley loaves and two small fish. But what are they among so many?'));
 }
 if(k==='littleLunch'){
   q.master=teacher(5.6);
   if(people.length===1)actor('Andrew',-2,0x0e7490);
   const tray=lunchTray();
   q.motion.push(()=>{
     tray.position.set(q.turn===2?5.1:people[0].x+1.07,q.turn===2?1:.51,1);
     if(q.turn===2)pitch(q.master,.2);
   });
   start(point(-2,'Show Andrew the lunch','Andrew told Jesus about the five barley loaves and two small fish. How could so little feed so many?'),
     point(4,'Bring the lunch to Jesus','Jesus took the loaves and gave thanks. The disciples would serve the crowd.'));
 }
 if(k==='fullHillside'){
   S.level.onAndrew?.(people[0].p);
   pitch(teacher(0),0);choir(11);
   const food=Array.from({length:12},(_,i)=>draw('bread',i*1.36-7.5,-.07,-1.16));
   food.forEach(m=>m.visible=false);
   q.motion.push(()=>food.forEach((m,i)=>m.visible=q.turn>0||age>1.4+i*.17));
   start(point(-1,'Receive bread from Jesus','There was enough for the families on both sides of the hill. Jesus supplied it all.'),
    pair(4,'Pass the food along','Now take the baskets downhill. Everyone can have as much as they want.'));
 }
 if(k==='aloneAbove'){
   const lord=teacher(1);choir(10);
   for(let i=0;i<5;i++)box(3+i, i*.4,-2,1.04,.85*i+.2,1.55,0x9f9658);
   q.motion.push(()=>{if(q.turn){lord.position.y=Math.min(4,(lord.position.x-1)*.68);}});
   start(point(1,'Watch Jesus leave','Jesus knew what they intended. He withdrew to the mountain alone.',()=>drift(lord,7,.42)),
    point(-4,'Stay with the disciples','When evening came the disciples went down to the sea. Their next journey began on the water.'));
 }
 if(k==='quailCamp'){
   draw('tent',6,0,-2);draw('tent',-6,0,-2);
   guest('Moses',-2);
   const camp=[-7,7,-8,8].map((x,i)=>actor('campGuest'+i,x,[0x873341,0x356757,0xa38248,0x634881][i],.85));
   const flock=Array.from({length:10},(_,i)=>{
     const bird=group(0,0,-1.7+i%3*.65);
     oval(0,.23,0,.39,.25,.2,0x795337,bird);
     oval(.27,.44,0,.19,.18,.16,0xa57a4a,bird);
     oval(.43,.42,0,.11,.044,.068,0xe9aa41,bird);
     oval(.31,.48,.14,.032,.032,.026,black,bird);
     const wing=oval(-.08,.28,.14,.29,.13,.09,0xc49c6b,bird);
     for(let j=0;j<3;j++)oval(-.21+j*.13,.3,.226,.033,.059,.02,0xf5deba,bird);
     return {bird,wing};
   });
   q.motion.push(t=>flock.forEach(({bird,wing},i)=>{
     const elapsed=age-(q.evening??Infinity);
     const u=S.gentleMotion?1:Math.min(1,Math.max(0,(elapsed-i*.12)/2));
     bird.visible=elapsed>=0;
     bird.position.x=-14+(6+i*1.72)*u;
     bird.position.y=(1-u)*(4+i%3*.45);
     wing.rotation.z=S.gentleMotion?0:(1-u)*Math.sin(t*14+i);
   }));
   start(point(-2,'Call as Aaron','Aaron: Come before the LORD. He has heard your complaints.',()=>{
       camp.forEach((m,i)=>drift(m,[-3,3,-4,4][i]));
       q.evening=age+1;q.until=age+4.2;q.waitLabel='Look up · Evening comes to the camp';
     }),
    point(4,'Look beside the tents','That evening quail came and covered the camp. The LORD gave them meat to eat.'));
   return;
 }
 if(k==='morningDew'){
   draw('tent',-7,0,-2);draw('tent',7,0,-2);
   guest('Aaron',-5);
   const child=person('campChild',4,0,-.94,0x496889,true,.73);
   const dew=Array.from({length:13},(_,i)=>{
     const x=i-6;
     for(let j=0;j<3;j++)oval(x+j*.21,.085,.75+j*.26,.15,.073,.13,white);
     return oval(x+.21,.18,1,.83,.31,.65,0xa5d5dc);
   });
   q.motion.push(()=>dew.forEach((m,i)=>{
     const u=S.gentleMotion?Number(age>=2):Math.min(1,Math.max(0,age-1-i*.075));
     m.scale.set(.83*(1-u),.31*(1-u),.65*(1-u));m.visible=u<1;
   }));
   q.until=3;q.waitLabel='Watch the dew disappear';
   start(point(-3,'Look at the fine flakes','When the dew lifted, something fine as frost lay on the ground. The people asked each other what it was.',()=>drift(child,2.8)),
     point(2,'Answer as Moses','Moses: This is the bread the LORD has given you to eat. Gather as much as each person needs.'),
     point(5,'Join the families','Just for our game, use the windbreaks and share the portions on one loop through camp.'));
   return;
 }
 if(k==='dawnManna'){
   draw('tent',-5,0,-2);draw('tent',5,0,-2);
   const flakes=Array.from({length:35},(_,i)=>oval(i*.48-8,.17,-.22,.13,.12,.11,white));
   q.motion.push(()=>flakes.forEach((m,i)=>m.scale.y=Math.max(.07,1-(age-i*.08)*.18)));
   start(pair(-5,'Measure for the smaller tent','Some gathered more and others less. When they measured, no one had too little.'),
    pair(5,'Measure for the larger tent','No one had too much. They gathered fresh manna each morning.'));
 }
 if(k==='spoiled'||k==='sixthDay'){
   const ordinary=k==='spoiled';
   (ordinary?[0]:[-3,3]).map(x=>{draw('bowl',x,0,-1);return oval(x,.58,-1,.54,.21,.4,white);});
   if(ordinary){
     const worms=Array.from({length:8},(_,i)=>oval(i*.13-.45,.72,-.84,.06,.14,.06,0x7e4929));
     q.motion.push(t=>worms.forEach((m,i)=>{m.visible=q.turn>0;m.rotation.z=.86*Math.sin(t*6+i);}));
     start(point(0,'Look in the dish','It was full of worms and smelled bad. Moses was angry.'),
      choice(5,['Keep every extra portion','Gather each morning','Store it for a week'],'On an ordinary day what should they do','They could trust the LORD to provide again.'));
   }else{
     const lid=oval(3,.96,-1,.69,.09,.64,wood);lid.visible=false;
     start(pair(-3,'Prepare today’s food','Bake or boil what you need today. Set aside the rest for tomorrow.',()=>lid.visible=true),
      point(3,'Lift the lid next morning','The food had kept. There was no bad smell and there were no worms.',()=>lid.visible=false));
   }
 }
 if(k==='restDay'){
   draw('tent',-4,0,-2);draw('tent',5,0,-2);feast(0);
   start(station(0,'Rest by the meal','This time keeping food was obedience. God gave them the Sabbath. The people rested on the seventh day.',null,'hold'));
 }
 if(k==='thirst'){
   choir(8);draw('rock',5,0,-1);
   start(point(-4,'Listen to the complaint','At Rephidim the people asked whether the LORD was among them. Moses cried out that they were almost ready to stone him.'),
    point(5,'Go with the elders','God said he would stand before Moses on the rock at Horeb.'));
 }
 // Seven different pictures for the letters. These are illustrations, not new visions.
 if(k==='firstLove'){
   tree(-5,-2);draw('house',5,0,-2);
   const neighbor=actor('neighbor',-6.3,0x916143),bread=draw('bread',5,1,.3);
   bread.scale.setScalar(.48);pitch(neighbor,.48);
   const fruit=[-1,0,1].map((dx,i)=>oval(-5+dx,3+i%2,-.6,.2,.23,.2,0xcb4130));
   fruit.forEach(f=>f.visible=false);
   q.motion.push(()=>{if(q.turn===1)bread.position.x=people[0].x+.52;});
   start(point(5,'Take bread from the house','A picture for our game. Remember, repent and do the works you did at first.'),
    pair(-5,'Share with your neighbor','Jesus promised the one who overcomes fruit from the tree of life.',()=>{
      bread.position.set(-6,1,-.68);pitch(neighbor,0);fruit.forEach(f=>f.visible=true);
    }));
 }
 if(k==='faithful'){
   for(let i=-4;i<=4;i++)post(i*1.9,2,-1,.1,4,wood);
   const prisoner=actor('prisoner',4.75,0x97744f);prisoner.position.z=-1.48;
   const crown=post(5,3,-1,.63,.34,gold);crown.visible=false;
   start(point(-4,'Listen in the darkness','Jesus told them not to fear what they were about to suffer.'),
     harmony(4,'Stand beside the prisoner','Be faithful even to death. Jesus promised the crown of life.',()=>{crown.visible=true;prisoner.rotation.y=-1;}));
 }
 if(k==='whiteStone'){
   for(const x of [-5,0,5])oval(x,.43,-1,.71,.48,.42,x===0?white:0x787069);
   start(station(0,'Find the white stone','Jesus promised hidden manna and a white stone bearing a new name.',null,'match'));q.answers=['Gray stone','Dark stone','White stone'];
 }
 if(k==='holdFast'){
   const cord=box(0,1,-1,10,.1,.09,gold);const star=draw('star',0,3,-1);star.visible=false;
   start(effort(-5,'Hold the cord together','Jesus told the faithful to hold fast until he comes. He promised the morning star.',()=>{star.visible=true;cord.visible=false;}));
 }
 if(k==='wake'){
   skyline(9);const lights=[-5,0,5].map(x=>oval(x,2,-1,.29,.58,.29,gold));
   lights.forEach(m=>m.visible=false);
   start(...[-5,0,5].map((x,i)=>pulse(x,'Sound the watch · '+(i+1),['Wake up.','Remember what you received and heard.','Keep it and repent. Jesus promised white clothing to the one who overcomes.'][i],()=>lights[i].visible=true)));
 }
 if(k==='openDoor'){
   arch(6,gold);box(7.64,1.43,-2,.29,2.84,1.55,wood);
   start(street([-3,0,3],6,'Reach the open door','Jesus told them to hold on to what they had so no one would take their crown.'));
 }
 if(k==='knock'){
   draw('house',4,0,-2);const door=box(4,1.32,-.82,1.83,2.64,.16,wood);
   const coins=Array.from({length:6},(_,i)=>post(-5,.11+i*.14,-1,.49,.12,gold));
   clayJar(-3,-1);
   start(point(-4,'Examine the riches','They were neither cold nor hot. Jesus said he would spit them out because they were lukewarm.',()=>coins.forEach(m=>m.visible=false)),
    pulse(4,'Listen for the knock','Jesus corrects those he loves. Be earnest and repent. He stands at the door and knocks.'),
    point(4,'Open the door','He promised to come in and share a meal with the person who hears and opens.',()=>{drift(door,6);feast(2);}));
 }
 if(k==='gabriel'){
   // Luke 1:26–38. Only Mary meets Gabriel. The family opens a picture
   // of the news about Elizabeth, who is elsewhere during this exchange.
   const messenger=q.master=angel(2.5);
   messenger.rotation.y=-1.14;
   const page=group(-5,2.88,-1.85);
   const paper=box(0,0,0,4.4,2.9,.08,0xffe4b1,page);
   const rods=[-1,1].map(side=>post(side*.2,0,.08,.135,3.18,wood,page));
   const picture=group(0,0,.13,page);
   box(0,-.25,0,3.88,1.85,.035,0x91c6cb,picture);
   for(let i=0;i<3;i++)oval(i*1.15-1.15,-.75,.06,.78,.36+i*.11,.05,i%2?0x54865a:0x79a450,picture);
   box(.58,-.33,.17,1.39,1.18,.06,0xf5ba7a,picture);
   box(.58,.31,.18,1.62,.17,.07,0x934833,picture);
   box(.48,-.54,.22,.49,.78,.06,0x733e37,picture);
   box(.96,-.22,.23,.23,.24,.06,0x3c5065,picture);
   const months=Array.from({length:6},(_,j)=>oval(-1.47+.59*j,1,.1,.17,.17,.06,0xb96727,picture));
   q.motion.push(()=>{
     const reveal=q.turn>=4;
     const u=reveal?(S.gentleMotion?1:Math.min(1,(age-q.openedAt)*1.7)):0;
     paper.scale.x=.4+4*u;
     rods.forEach((rod,i)=>rod.position.x=(i?1:-1)*(.2+2*u));
     picture.visible=u>.01;picture.scale.x=Math.max(.01,u);
     months.forEach((m,i)=>m.visible=u>i/6);
     messenger.visible=q.turn<5;
   });
   start(point(-1,'Mary · Approach Gabriel','Gabriel: Do not be afraid, Mary. You will have a son. Name him Jesus. His kingdom will never end.'),
     point(.85,'Ask Gabriel how','Mary: How can this happen? I am a virgin.'),
     point(.85,'Hear Gabriel’s reply','Gabriel: The Holy Spirit will come upon you. The holy child will be called the Son of God.'),
     point(-5,'Open our picture of Elizabeth’s home','Gabriel: Your relative Elizabeth is expecting a son in her old age. This is her sixth month. Nothing is impossible with God.',()=>{q.openedAt=age;}),
     point(.85,'Answer Gabriel as Mary','Mary: I am the Lord’s servant. May it happen to me as you have said.'));
 }
 if(k==='nightWarning'||k==='egyptReturn'){
   const egypt=k==='egyptReturn';
   const plaster=egypt?0xb18058:0xb29a82;
   box(0,2.8,-4.4,26,5.6,.28,plaster);
   for(const x of [-7,-1,6]){
     box(x,3.3,-4.1,2.14,2.28,.17,0x172a52);
     for(let i=-2;i<3;i++)oval(x+.32*i,3.32+.78*Math.cos(i*4+x),-3.96,.042,.04,.04,white);
     box(x,2.1,-3.94,2.54,.21,.55,wood);
     post(x+1.7,2.7,-4,.18,5.4,egypt?0x4b807f:wood);
     if(egypt)box(x+1.7,5.24,-4,.62,.26,.6,gold);
   }
   clayJar(-6,-1.7);draw('bed',-3,0,-1);angel(3);
   if(k==='nightWarning'){
     start(point(-3,'Listen to the angel','Angel: Get up! Take the child and his mother. Escape to Egypt and stay there until I tell you.'),
       point(1,'Hear why you must leave','Angel: Herod will search for the child to kill him.'),
       point(-3,'Get up now','Joseph got up. He took the child and his mother away that very night.'));
   }else{
     start(point(-3,'Listen to the angel','Angel: Get up. Take the child and his mother back to Israel. Those who wanted to kill the child are dead. (Retold)'),
       point(3,'Set out together','Joseph took the child and his mother and went to the land of Israel.'));
   }
 }
 if(k==='egyptStay'||k==='galileeTurn'||k==='egyptReturn'||k==='path'&&S.level.id==='6-2'){
   const role=k==='egyptStay'?0:1;
   const mother=people[role]?.m||person('Mary of Nazareth',2,0,-1.15,0x335d9d,true);
   const shawl=group(0,0,0);
   for(let i=-1;i<=1;i++)oval(i*.15,i*.04,0,.2,.21,.18,i?white:0xd9bc89,shawl);
   q.motion.push(()=>{
     if(!people[role]){
       mother.position.x=people[0].m.position.x+(k==='path'?-1.12:1.65);
       mother.position.y=people[0].m.position.y;
       mother.rotation.y=k==='path'?1.24:-1.24;
     }
     shawl.position.set(mother.position.x+.38*Math.sin(mother.rotation.y),mother.position.y+.89,mother.position.z+.41);
   });
   if(k==='egyptStay'){
     draw('house',3,0,-2);
     if(!people[1])actor('Joseph of Nazareth',4,0x885333);
     const lamps=[-6,-5,-4].map(x=>{oval(x,.16,-1,.35,.17,.23,wood);return oval(x,.46,-1,.08,.19,.08,gold);});
     start(point(2,'Shelter with the child','When the wise men did not come back, Herod was furious. He ordered the killing of boys two years old and younger in Bethlehem and the surrounding area.',()=>lamps.forEach(m=>m.visible=false)),
       [0,'Be still for the grieving families','Matthew tells of Rachel weeping for her children. She would not be comforted, because they were gone. (Matthew 2:17–18)',null,'hold']);
   }
   if(k==='galileeTurn'){
     arch(5,0xb79877);draw('house',-5,0,-2);tree(-7,-2);
     const postRoad=box(5,.7,-1,2.72,.14,.14,wood);postRoad.visible=false;
     start(point(3,'Listen at the road to Judea','Warned in a dream, Joseph turned aside into Galilee.',()=>postRoad.visible=true),
       point(-4,'Make a home in Nazareth','The family settled in Nazareth. This fulfilled what the prophets said. He would be called a Nazarene.'));
   }
 }
 if(k==='josephDream'){
   draw('bed',-3,0,-1);angel(4);
   start(point(-3,'Listen to the angel','Joseph was told to take Mary as his wife. Her child was from the Holy Spirit.'),
    point(4,'Remember the name','Joseph was to name him Jesus because he would save his people from their sins. Joseph woke and obeyed.'));
 }
 if(k==='bethlehemRoad'||k==='longRide'){
   arch(7,0xd8a863);obstacles([-3,1,4]);q.ride=k==='longRide';
   if(q.ride){
     q.camel=people.map((a,i)=>{
       const c=group(0,0,0);
       const coat=i%2?0xb7804f:0xd3a165;
       oval(0,.94,0,.91,.48,.45,coat,c);
       const legs=[];
       for(const side of [-1,1])for(const z of [-.21,.21]){
         const leg=group(0,0,0);c.add(leg);leg.position.set(side*.56,.88,z);
         post(0,-.42,0,.078,.84,coat,leg);
         oval(-.035,-.81,0,.146,.077,.119,0x563829,leg);legs.push(leg);
       }
       const tail=oval(.9,.84,0,.063,.34,.065,wood,c);tail.rotation.z=.32;
       q.motion.push(t=>legs.forEach((leg,j)=>leg.rotation.z=a.h?.37*(j<2?1:-1):S.gentleMotion?0:.18*Math.sin(9*t+j*2.2)));
       for(const z of [-1,1]){
         oval(-.91,2.03,.215*z,.055,.065,.038,black,c);
         oval(-.73,2.17,.135*z,.09,.14,.066,coat,c);
       }
       oval(-1.26,1.91,0,.23,.14,.186,0xe6ba83,c);
       oval(-1.42,1.97,0,.069,.056,.144,wood,c);
       oval(0,1.24,0,.52,.43,.42,0xb5814b,c);box(0,1.53,0,.86,.12,.85,i%2?0xae5041:0x347f95,c);
       oval(-.73,1.38,0,.2,.66,.25,0xb5814b,c).rotation.z=.24;oval(-.98,1.97,0,.39,.22,.24,0xb5814b,c);
       return c;
     });
   }
   start(crossing(7,q.ride?'Ride toward the field':'Cross the hills together',q.ride?'Rebekah and her young women traveled by camel. In the evening Isaac went out to meditate in the field.':'Joseph and Mary reached Bethlehem. The hills and jumps are part of our game.'));
 }
 if(k==='guestRoom'||k==='seeChild'){
   const baby=childInManger();
   if(k==='guestRoom'){
     const show=reveal(baby);choir(8);
     start(point(-4,'Look for space','There was no room for them in the lodging place. Mary gave birth to her firstborn son.'),
      point(1,'Look in the manger','Mary wrapped him in swaddling cloths and laid him in a manger. Joseph gave him the name Jesus.',show));
   }else{
     actor('Mary',-.55,0x446599);actor('Joseph of Nazareth',2.76,wood);
     start(pair(-2.5,'Gather at the manger','The shepherds told them what the angel had said about this child. Mary kept all these things in her heart.'));
   }
 }
 if(k==='charcoal'||k==='cockcrow'){
   emberCourt();
   if(k==='charcoal'){
     person('maid',-2,0,-1,0x63707d,true);
     start(point(0,'Warm yourself at the fire','A servant girl studied Peter’s face in the firelight. She said he had been with Jesus. Peter denied knowing him.'),
      point(4,'Hear the second accusation','A little later someone else said Peter was one of them. Again Peter denied it.'));
   }else{
     const lord=teacher(5);lord.rotation.y=2.5;
     const bird=group(-4,2.48,-2);oval(0,.42,0,.48,.32,.27,wood,bird);oval(.32,.75,0,.24,.24,.21,0xb25a32,bird);
     for(let i=0;i<3;i++)oval(.18+i*.11,1,0,.084,.14,.06,0xc53836,bird);
     box(.58,.78,0,.18,.095,.13,gold,bird);
     const show=reveal(bird);
     start(point(-4,'Listen by the wall','Peter denied it a third time. While he was still speaking a rooster crowed.',()=>{show();}),
       point(3,'Look toward Jesus','The Lord turned and looked at Peter. Peter remembered Jesus had warned him he would deny him three times.',()=>lord.rotation.y=-.9),
       point(-7,'Leave the courtyard','Peter went out and wept bitterly.',()=>pitch(people[0].m,.55)));
   }
 }
 if(k==='frogCourt'||k==='frogPrayer'){
   const court=k==='frogCourt';
   const brother=guest('Aaron',-5,0x1e3a8a);
   if(brother)brother.rotation.y=1;
   for(const side of [-1,1])post((court?0:-7)+side*(court?7:1),2,-2,.38,4,0xcda65c);
   for(let i=0;i<6;i++){
     const frog=group(-6+i*2.35,0,.88);
     oval(0,.21,0,.36,.22,.25,0x54973c,frog);
     for(const d of [-1,1]){
       oval(.18*d,.38,.12,.12,.12,.12,0x91c956,frog);
       oval(.18*d,.4,.23,.054,.06,.04,black,frog);
     }
     q.motion.push(t=>frog.position.y=S.gentleMotion?0:Math.max(0,Math.sin(3*t+i*2))*.62);
   }
   if(court){
     const king=actor('Pharaoh',5,0x245f77,1.14);
     post(5,1.84,-1.15,.45,.19,gold);
     for(const d of [-1,1])for(let i=0;i<5;i++)box(5+d*.4,1.76-i*.115,-1.15,.16,.115,.44,i%2?0x245f77:gold);
     q.king=king;
     start(point(2,'Ask Pharaoh when','Moses: When shall I pray for you and your people?',()=>{if(brother)drift(brother,.6);}),
       point(2,'Hear his answer','Pharaoh: Tomorrow.',()=>king.rotation.y=-1.3),
       point(2,'Answer as Moses','Moses: As you say. You will know there is no one like the LORD our God. The frogs will remain only in the Nile.'));
   }else{
     start(pair(4,'Walk out together','Moses cried out to the LORD. God heard Moses.',()=>{
       if(brother)drift(brother,2);
       const m=people.find(a=>a.role==='Moses')?.m;
       pitch(m,.48);
     }));
   }
   return;
 }
 if(k==='nile'){
   water();box(0,.11,-2,32,.1,3.8,0x8d3137);
   for(let j=0;j<4;j++)draw('fish',j*3-5,.19,-2).rotation.z=Math.PI;
   start(station(-3,'Dig beside the river','The fish died. The river stank. The Egyptians dug along the banks for drinking water.',null,'hold'),
    point(5,'Look toward the palace','Pharaoh went home without taking it to heart. Seven days passed.'));
 }
 if(k==='dust'||k==='flies'||k==='locustWind'){
   const locust=k==='locustWind',dust=k==='dust';
   for(let j=0;j<44;j++){
     const insect=group(0,0,-.8);
     oval(0,0,0,locust?.15:.058,.052,.042,black,insect);
     if(!dust)oval(0,.068,0,.13,.049,.04,locust?0xc8a053:0xb2d4d8,insect).rotation.z=.48;
     q.motion.push(t=>insect.position.set(((j*1.7+t*(locust?4:1.65))%(dust?16:locust?21:10))-9,(dust?.24:1.7)+Math.sin(j*4+t*5)*(dust?.2:1.29),-.48));
   }
   if(dust)start(choice(-5,['God’s finger','A trick','A sandstorm'],'What did the magicians recognize','They could not produce lice. They told Pharaoh it was the finger of God. His heart was hard.'));
   else if(!locust){
     draw('house',6,0,-2);obstacles([-3,0],0x936241);
     start(crossing(6,'Reach Goshen','No swarms there! Pharaoh promised to let the people go. When the LORD removed the flies, Pharaoh refused again.'));
   }else{
     const crops=Array.from({length:12},(_,i)=>draw('grain',i*1.24-7,0,-1));
     q.motion.push(t=>crops.forEach((m,i)=>m.scale.y=Math.max(.08,1-Math.max(0,t*1.8-i))));
     obstacles([-4,0,3]);
     start(crossing(6,'Cross the bare field','Locusts ate what the hail had spared. Nothing green remained on the trees or in the fields.'));
   }
 }
 if(k==='locustPlea'){
   prop.visible=false;goal=4;focus.position.set(goal,0,0);
   q.turn=0;q.leaps=0;
   q.pharaoh=actor('Pharaoh',6,0x245f77,1.14);
   post(6,1.84,-1.15,.45,.19,gold);
   for(const d of [-1,1]){
     for(let i=0;i<5;i++)box(6+d*.4,1.76-i*.115,-1.15,.16,.115,.44,i%2?0x245f77:gold);
     post(5+d*3.2,2,-2,.37,4,0xcda65c);
   }
   box(5,4,-2,7.6,.35,.8,gold);
   q.brother=guest('Aaron',-8,0x1e3a8a);
   // The optional clean jumps are a shared game score. The wind always comes.
   q.waves=[1,-2,-5].map((x,i)=>{
     const flock=group(x,0,0);
     for(let j=0;j<9;j++){
       const insect=group(.26*(j%3-1),.16+.16*Math.floor(j/3),.38*(j%2),flock);
       oval(0,0,0,.15,.064,.055,black,insect);
       oval(-.05,.07,0,.14,.05,.04,0xe4af55,insect).rotation.z=-.52;
       q.motion.push(t=>insect.position.y=.16+.16*Math.floor(j/3)+.068*Math.sin(t*9+j));
     }
     flock.visible=false;
     const pip=oval(4.25+i*.75,3.39,-1,.18,.18,.18,0x80503a);
     return {x,flock,pip};
   });
   for(let i=0;i<32;i++){
     const bug=group(0,0,-1.65);
     oval(0,0,0,.15,.06,.06,black,bug);
     oval(0,.08,0,.13,.05,.04,0xe8b85d,bug).rotation.z=.55;
     q.motion.push(t=>{
       const off=q.turn>=3?Math.min(1,(age-q.cue)/1.55):0;
       bug.position.x=(i*3.78+t*.62)%18-9+(S.gentleMotion?0:off*21);
       bug.position.y=2.5+Math.sin(i*5+t*3)*.67;
       bug.visible=off<1;
     });
   }
   return;
 }
 if(k==='herds'){
   for(let i=0;i<3;i++)animal(group(i*1.6+2,0,-1),'sheep');
   start(point(-4,'Look across the empty field','Pharaoh’s messengers found that none of Israel’s livestock had died.'),
    point(4,'Bring the report back','Even after hearing the difference, Pharaoh refused to release Israel.'));
 }
 if(k==='boils'){
   court();const m=actor('magician',3,0x823243);
   start(point(3,'See who is missing','The magicians could not stand before Moses because of the boils. The LORD hardened Pharaoh’s heart.',()=>drift(m,12)),
    point(-3,'Hear the warning','Hail was coming. Those who feared the LORD brought their servants and livestock under shelter.'));
 }
 if(k==='campCall'){
   q.turn=0;goal=4.3;focus.position.set(goal,0,0);prop.visible=false;
   q.moses=actor('Moses',6,0x88402a,1.08);
   post(5.42,1,-.87,.045,2,wood);
   q.camp=[2,-2,-6].map((x,i)=>{
     draw('tent',x,0,-3.1).scale.setScalar(.9);
     const color=[0x34798c,0x963163,0x6c478f][i];
     const giver=actor('giver'+i,x,color);
     const bundle=group(x,.65,-.6);
     for(let j=0;j<3;j++)box(0,.11*j,0,.88,.1,.49,j===1?white:color,bundle);
     const flag=group(x,2.5,-2.8);
     post(0,.4,0,.04,1.15,wood,flag);
     box(.48,.74,0,.9,.46,.08,color,flag);
     box(.48,.74,.05,.7,.1,.03,white,flag);
     flag.visible=false;
     return {x,giver,bundle,flag};
   });
   q.calls=Array.from({length:4},()=>{
     const ring=mesh('callRing',()=>new T.TorusGeometry(1,.045,6,30),gold,0,1,0);
     ring.visible=false;return ring;
   });
   return;
 }
 if(k==='darkDays'){
   scene.background.setHex(0x0c1325);sun.intensity=.15;
   prop.visible=focus.visible=false;goal=7;q.turn=0;q.echoes=0;
   // Light is already present in every Israelite home. A jump plays a note,
   // never switches it on. The entire street is accessible at ground level.
   q.homes=[-4,0,4].map((x,i)=>{
     draw('house',x,0,-2);
     // Backlight the doorway in front of the dark door slab.
     box(x,1.38,-1.77,1.54,2.52,.18,0xffe694);
     for(const d of [-1,1])box(x+d*.92,1.38,-1.76,.09,2.52,.18,wood);
     const face=actor('home'+i,x,[0x45799a,0x98472a,0x406447][i],.83);
     face.position.z=-1.28;
     const lamp=group(x,2.47,-.55);
     oval(0,0,0,.33,.14,.25,0xca7b2f,lamp);
     oval(.16,.24,0,.11,.21,.1,gold,lamp);
     return {x,face,lamp};
   });
   return;
 }
 if(k==='lastAudience'){
   prop.visible=false;q.turn=0;goal=3.5;focus.position.set(goal,0,0);
   q.ruler=actor('Pharaoh',5.6,0x245f77,1.14);
   post(5.6,1.84,-1.15,.45,.19,gold);
   for(const d of [-1,1])for(let i=0;i<5;i++)box(5.6+d*.4,1.76-i*.115,-1.15,.16,.115,.44,i%2?0x245f77:gold);
   const flock=group(-4,0,-1.45);
   for(let i=0;i<3;i++){
     const m=group((i-1)*1.44,0,-Math.abs(i-1)*.6,flock);
     animal(m,i?'sheep':'ram');m.scale.setScalar(.78);m.rotation.y=2.74;
   }
   for(const d of [-1,1])box(d*1.28,1.4,-1.3,.54,2.8,1.7,0xc5976d);
   box(0,2.8,-1.3,3.2,.45,1.95,wood);
   q.doors=[-1,1].map(d=>box(d*1.54,1.29,-1.63,1,2.58,.3,wood));
   return;
 }
 if(k==='council'){
   court();choir(9);
   start(point(-4,'Hear the accusation','The council saw Stephen’s face like the face of an angel. The high priest asked if the accusations were true.'),
    point(4,'Follow Stephen’s answer','Stephen told Israel’s story. Travel back with him through three memories.'));
 }
 if(k==='memoryStars'){starPath();draw('tent',-4,0,-2);obstacles([-1,3]);start(crossing(6,'Follow the call','God promised Abraham the land before Abraham even had a child.'));}
 if(k==='memoryPit'){
   post(-4,.19,-1,1.4,.34,wood);post(-4,.38,-1,1,.045,black);draw('grain',4,0,-1);
   start(point(-4,'Remember the pit','God was with Joseph even in Egypt.'),pair(4,'Open the grain stores','God rescued Joseph from trouble. During the famine Joseph’s family found food in Egypt.'));
 }
 if(k==='memoryBush'){
   draw('bush',4,0,-1);fire(4);
   start(station(1,'Stop before the bush','God met Moses in the wilderness. Later Solomon built the temple, but no house made by human hands can contain the Most High.',null,'hold'));
 }
 if(k==='heavenOpen'){
   choir(9);const lord=teacher(4);lord.position.y=2.1;const shine=reveal(lord);
   start(point(0,'Look toward heaven','Full of the Holy Spirit, Stephen saw God’s glory and Jesus standing at God’s right hand.',()=>{shine();scene.background.setHex(0xffdf95);}),
    point(4,'Hear Stephen testify','Stephen told the council what he saw. They shouted and stopped their ears.'));
 }
 if(k==='lastPrayer'){
   const stephen=actor('Stephen',1,0x3e687e);actor('Saul',6,0x613345);draw('cloth',5,0,-1);
   start(point(-3,'Listen to Stephen’s prayer','As they stoned Stephen, he called on the Lord Jesus to receive his spirit.',()=>pitch(stephen,.7)),
    point(1,'Hear his last words','He knelt and asked the Lord not to hold this sin against them. Stephen died. Saul approved of his death.',()=>{scene.background.setHex(0x54445b);stephen.visible=false;sun.intensity=.28;}));
 }
 if(k==='scatter'){
   arch(6,0xc19362);obstacles([-2,2]);
   start(crossing(6,'Leave Jerusalem together','The apostles stayed. Believers scattered through Judea and Samaria, telling the good news wherever they went. One was Philip.'));
 }
 if(k==='twist'){
   tree(0,-2);
   start(choice(0,['Every tree was forbidden','Nothing was forbidden','One tree was forbidden'],'What had God commanded','The serpent made God’s generous command sound different. Now watch what Adam and Eve did.'));
 }
 if(k==='fallFruit'){
   tree(0,-2);const f=oval(-.3,2.35,-.38,.22,.24,.24,0xf3ab52);
   const eve=people[0].m,adam=people[1]?.m||actor('Adam',2,0x358676);
   start(point(-1,'Listen at the tree','Eve took the fruit and ate it. She gave some to Adam, who was with her. He ate too.',()=>{
     const at=age;
     q.motion.push(()=>{
       const t=S.gentleMotion?2:Math.min(2,age-at);
       const m=t<1?eve:adam;
       f.position.set(m.position.x+.3,1.43,m.position.z+.25);f.visible=t<2;
       sun.intensity=1-.36*t;scene.background.setRGB(.57-.22*t,.76-.25*t,.84-.24*t);
     });
   }));
 }
 if(k==='whereLamb'){
   if(!people[1])actor('Abraham',2,0x7c2d12);
   const logs=draw('wood',-5,.9,.25);
   logs.scale.setScalar(.54);
   q.motion.push(()=>{logs.position.x=people[0].x-.55;});
   start(point(.35,'Ask your father','Isaac: Father, we have the fire and the wood. Where is the lamb for the burnt offering?'),
     point(.35,'Hear Abraham’s answer','Abraham: My son, God will provide himself a lamb for the burnt offering.'),
     pair(5,'Climb together','The two of them went on together.'));
 }
 if(k==='ramInstead'){
   const ram=draw('ram',4,0,-1);
   for(const x of [3,4.9])draw('reeds',x,0,-.5).scale.setScalar(.76);
   if(!people[1])actor('Abraham',1,0x7c2d12);
   start(pair(.65,'Look where Abraham looked','Abraham offered the ram as a burnt offering instead of his son. Isaac lived.',()=>{ram.visible=false;}));
 }
 if(k==='nameMountain'){
   draw('altar',-2,0,-2);
   start(choice(5,['The king provides','The LORD provides','The mountain provides'],'What does Jehovah-jireh mean','The LORD will provide. The angel of the LORD called to Abraham again and confirmed God’s promise.'));
 }
 if(k==='tentDoor'){
   draw('tent',-5,0,-2);feast(3);
   for(let j=0;j<3;j++)actor('visitor'+j,2+j*1.6,[white,0xc3a055,0x598491][j]);
   start(point(-5,'Listen at the tent door','One visitor said he would return next year. Sarah would have a son. Sarah was listening at the tent door.'),
    point(-5,'Hear the question','Sarah laughed to herself. They were both so old! The LORD asked why she laughed. Was anything too hard for the LORD?'),
    point(-5,'Hear Sarah answer','Afraid, Sarah denied laughing. The LORD said she had laughed.'));
 }
 if(k==='isaacBorn'){
   draw('tent',-5,0,-2);const cradle=group(1,.76,-1);
   oval(0,0,0,.69,.31,.36,white,cradle);oval(-.52,.07,0,.29,.28,.29,0xb97e50,cradle);
   q.motion.push(t=>cradle.rotation.z=.11*Math.sin(2*t));
   start(choice(0,['Ishmael','Esau','Isaac'],'What name had God chosen','Abraham named his son Isaac. His name recalls laughter.'),
    point(1,'Come close','Sarah said God had brought her laughter. Everyone who heard would laugh with her.'));
 }
 if(k==='wellPrayer'||k==='lowerPitcher'||k==='whoseDaughter'){
   const well=group(-4,0,-1.25);
   post(0,.38,0,1.04,.76,0x8b6948,well);
   post(0,.78,0,.9,.04,0x437b92,well);
   for(const sign of [-1,1])post(sign*.94,1.23,0,.09,2.46,wood,well);
   box(0,2.48,0,2.4,.19,.2,wood,well);
   const kneeling=api.animalMesh('camel',{kneel:true});
   cast.set('wellCamel',kneeling);stage.add(kneeling);
   kneeling.position.set(6,0,-2);kneeling.rotation.y=-1.24;
   if(k==='wellPrayer'){
     const visitor=actor('Rebekah',-8,0xbe185d);visitor.visible=false;
     start(point(4,'Rest the ten camels','At evening the servant made his ten camels kneel near the well. The women were coming out for water.'),
       point(-2,'Ask the LORD for guidance','He prayed that the young woman who offered him a drink and watered the camels would be the one God had chosen for Isaac.',()=>{
         visitor.visible=true;drift(visitor,-5,1);
       }));
   }else{
     if(people[1])people[1].x=3.4;
     else actor('Abraham’s servant',3.4,0x4d7c0f);
     if(k==='lowerPitcher'){
       const jar=clayJar(-4,-.12);
       const surface=post(0,.85,0,.13,.04,0x5ac8ff,jar);
       q.motion.push(()=>{
         const girl=people[0].m;
         if(!q.turn)return;
         const pour=q.turn>=2;
         jar.position.set(girl.position.x+.63,pour?.61:1.05,girl.position.z+.22);
         jar.rotation.z=pour?-.83:0;surface.visible=!pour;
       });
       start(point(-4,'Fill your pitcher','Servant: Please let me drink a little water from your jar.'),
         point(2.14,'Lower the jar for him','Rebekah: Drink, my lord.'),
         point(2.14,'Offer to water the camels','Rebekah: I will draw water for your camels too, until they finish drinking.'),
         point(-4,'Hurry back to the well','Rebekah ran back and drew for all ten. The servant watched in silence. The extra helpers and two jars are just for our game.'));
     }else{
       for(let i=0;i<3;i++)mesh('wellJewelry',()=>new T.TorusGeometry(.19,.047,8,18),gold,2.7+i*.36,1.05,.45).scale.setScalar(i===0?.5:1);
       start(point(1.9,'Hear the traveler’s question','Servant: Whose daughter are you? Is there room at your father’s house for us tonight?'),
         point(1.9,'Introduce yourself','Rebekah: I am Bethuel’s daughter. He is the son of Milcah and Nahor.'),
         point(1.9,'Offer a place to stay','Rebekah: We have plenty of straw and feed, and room for you to stay.'),
         point(1.9,'Hear his thanks','The servant bowed and worshiped the LORD. God had led him to Abraham’s own relatives.'),
         point(-5,'Run to tell your household','Rebekah told her mother’s household. Her brother Laban ran to the well and welcomed the traveler.'));
     }
   }
 }
 if(k==='willGo'){
   draw('house',-4,0,-2);arch(5,wood);guest('Laban',-4,0xab794c);
   if(people[1])people[1].x=-4;
   if(people[2])people[2].x=-2;
   if(people[3])people[3].x=4;
   start(point(-5.3,'Listen to the family','Family: Will you go with this man?'),
    point(-5.3,'Give your answer','Rebekah: I will go.'),
    pair(5,'Leave with the blessing','They prayed that her descendants would be many and would possess the gate of their enemies.'));
 }
 if(k==='inField'){
   guest('Isaac',5);guest('Servant',-4);draw('tent',6,0,-2);
   if(people[1])people[1].x=-4;
   if(people[2])people[2].x=5;
   const veil=box(0,0,0,.93,1,.04,0xf0ddbd);veil.visible=false;
   q.motion.push(()=>veil.position.set(people[0].x,1.31,people[0].m.position.z+.39));
   start(point(-4,'Ask the servant','It was his master Isaac. Rebekah covered herself with her veil.',()=>veil.visible=true),
    point(5,'Meet Isaac','The servant told Isaac everything. Isaac brought Rebekah into Sarah’s tent. She became his wife. He loved her and was comforted after his mother’s death.'));
 }
 if(k==='flax'){
   wall();const guard=actor('royal messenger',-7,0x883521);
   const stalks=[-4,4].map(x=>{
     const bundle=group(x,0,.8);
     for(let j=-6;j<=6;j++)box(j*.17,.57,0,.14,1.23,.13,j%2?gold:0xcb9649,bundle).rotation.z=.04*j;
     return bundle;
   });
   q.motion.push(t=>{guard.position.x=S.gentleMotion?-7:q.turn>1?Math.min(11,guard.position.x+q.delta*4):6*Math.sin(t*1.6);});
   start(pair(-4,'Duck behind the flax','Rahab said the men had left at dusk and urged the king’s men to hurry after them.'),
    station(4,'Cross when the guard moves away','The pursuers took the road to the Jordan. The city gate shut behind them. The crossing is part of our game.',()=>stalks.forEach(m=>m.visible=false),'watchGuard'));
   q.guard=guard;
 }
 if(k==='oath'){
   draw('window',5,0,-2);start(point(-3,'Hear what Rahab believes','She knew the LORD was God in heaven above and on earth below. She asked them to spare her whole family.'),
    pair(5,'Remember the promise','The spies pledged their lives for hers if she kept their mission secret. They agreed on a sign for her house.'));
 }
 if(k==='redWindow'){
   for(const x of [-5,0,5]){draw('house',x,0,-2);box(x,1.35,-.3,.14,2.7,.12,x===5?0xda2325:0xbdb19c);}
   const family=[0,1,2].map(j=>actor('family'+j,5+j*.5,0xb67746+j*0x152011));
   start(point(5,'Follow the scarlet cord','The spies brought out Rahab, her parents, her brothers and everyone with her.',()=>family.forEach((m,i)=>drift(m,-4-i,.45))),
    pair(-5,'Leave the city','They stayed outside the camp at first. Rahab lived among Israel because she had hidden the messengers.'));
 }
 function friendOnMat(x,y){
   const bed=group(x,y,.33);
   box(0,0,0,3.6,.14,1.1,0xb87944,bed);
   const patient=person('friendOnBed',0,0,0,0x538592,false,1.12);
   bed.add(patient);patient.position.set(1.04,.49,0);
   patient.rotation.set(0,.62,Math.PI/2,'ZXY');
   oval(-.94,.19,0,.49,.12,.46,white,bed);
   return bed;
 }
 if(k==='stretcher'){
   teacher(2.75);
   for(const x of [-5.6,5.6])box(x,3.06,-1,7.2,.32,3,wood);
   box(0,3.06,-1.9,4,.32,1.2,wood);
   const bed=friendOnMat(0,2.95);
   const ropes=[-1,1].flatMap(side=>[-1,1].map(z=>box(side*1.7,5,.33+z*.5,.07,1,.07,gold)));
   people.forEach((a,i)=>a.x=(i%2?1:-1)*(i<2?5:6));
   q.ends=[0,0];q.motion.push(()=>{
     const [a,b]=q.ends;bed.position.y=2.95-1.32*(a+b);bed.rotation.z=Math.atan((a-b)*2.64/3.4);
     ropes.forEach((r,i)=>{const h=.8+2.64*q.ends[i>>1];r.scale.y=h;r.position.y=3.75-h/2;});
   });
   const rope=(x,label,result)=>station(x,label,result,null,'rope');
   start(rope(-3,'Take either rope','Both sides are level. Meet in the middle and lower your friend.'),
    rope(0,'Lower together','The bed came to rest in front of Jesus. He saw their faith.'));
 }
 if(k==='forgiveRoof'){
   q.master=teacher(.5);q.master.rotation.y=1;
   actor('scribe',-6,0x815f41).rotation.y=1;
   friendOnMat(4,.31);
   start(point(-4,'Listen beside the scribes','Jesus: Which is easier, to tell this man his sins are forgiven, or to tell him to get up, take his mat and walk?'),
    point(-1,'Hear what Jesus will show them','Jesus: I want you to know that the Son of Man has authority on earth to forgive sins.'),
    point(-1,'Watch Jesus turn to your friend','Jesus: Get up, take your mat and go home.'));
 }
 if(k==='inspectWall'){
   wall();fire(-5);draw('rock',1,0,-1);
   const lamp=group(0,0,0);
   post(0,.85,0,.065,1.58,wood,lamp);
   oval(0,1.78,0,.18,.31,.16,gold,lamp);
   const glow=new T.PointLight(0xffae45,3.6,5);lamp.add(glow);glow.position.y=1.7;
   q.motion.push(t=>{
     const scout=people.reduce((a,b)=>Math.abs(a.x-goal)<Math.abs(b.x-goal)?a:b);
     lamp.position.set(scout.x+.48,0,.6);glow.intensity=3.6+.32*Math.sin(7*t);
   });
   const opponents=['Sanballat','Tobiah','Geshem'].map((name,i)=>{
     const m=actor(name,6+i*1.28,[0x7f1d1d,0x365314,0x713f12][i]);m.visible=false;return m;
   });
   start(point(-5,'Leave by the Valley Gate','Fire had destroyed the gates. The wall lay in ruins.'),
    point(1,'Look for a way through','There was no room for the animal to pass. Nehemiah went up by the valley.'),
    pair(-5,'Return to the gate','Nehemiah told the people how God had helped him. They agreed to rebuild.',()=>{
      lamp.visible=false;scene.background.setHex(0xd9b698);sun.intensity=1;
      opponents.forEach((m,i)=>{m.visible=true;drift(m,3.5+i*1.35);});
    }),
    point(2,'Face Sanballat, Tobiah and Geshem','Mockers: What are you doing? Are you rebelling against the king?',()=>{opponents.forEach(m=>pitch(m,.22));}),
    point(2,'Answer as Nehemiah','Nehemiah: The God of heaven will help us succeed. We are His servants. We will rise up and build.',()=>{
      opponents.forEach((m,i)=>drift(m,12+i*1.25));
    }));
 }
 if(k==='ono'){
   wall();challenger('Sanballat',7,0xa13f34);
   start(choice(-5,['Keep building','Leave for Ono','Abandon the city'],'They meant harm. What did Nehemiah do','Four times they sent the same invitation. Four times he replied that the work could not stop.'),
    point(5,'Read the fifth message','An open letter claimed Nehemiah planned rebellion and wanted to be king. He denied the lie and asked God for strength.'),
    pair(-3,'Stay beside the builders','Shemaiah tried to frighten Nehemiah into hiding in the temple. Nehemiah refused. God helped them finish in fifty-two days.'));
 }
 if(k==='refusal'){
   feast(5);challenger('Nabal',6,0x9f5045);
   for(let i=0;i<3;i++)animal(group(i*2-5,0,-2),'sheep');
   start(point(4,'Give David’s greeting','Nabal insulted David. He would not give his bread, water or meat to these men.'),
     pair(-5,'Bring back the answer','The young men reported every word. David ordered his men to put on their swords.'));
 }
 if(k==='warning'){
   feast(4);guest('Abigail',6,0x436790);
   start(pair(4,'Tell how the shepherds were protected','The servant said David’s men had been like a wall around them night and day. Danger was coming.'),
     pulse(-3,'Hurry to prepare the food','Abigail hurried to prepare bread, wine, dressed sheep, grain, raisins and fig cakes. She did not tell Nabal.'));
 }
 if(k==='intercept'){
   const david=people[1]?null:actor('David',7,0x3f774c),army=[];
   if(people[1])people[1].x=7;
   const mount=q.mount=group(-6,0,-1);
   animal(mount,'donkey');
   if(!api.animalMesh)for(const side of [-1,1])oval(-.68,1.52,.15*side,.095,.39,.12,wood,mount);
   box(0,1.29,0,.94,.17,.89,0x903342,mount);
   mount.rotation.y=Math.PI;
   const food=draw('bread',-4.4,.04,-.25);
   for(let j=0;j<5;j++)army.push(person('guard'+j,8+j,0,-2.3,0x863e29,false,.91));
   q.motion.push(t=>{
     const front=7-Math.min(5,t*1.3);
     if(david)david.position.x=front;
     army.forEach((m,j)=>m.position.x=front+1.18*(j+1));
     if(q.turn>=2)food.position.set(people[0].x+.78,.48,.72);
   });
   start(station(0,'Dismount and bow','Abigail: Please listen to me. I did not see the young men you sent. (1 Samuel 25:24–25, retold)',()=>pitch(people[0].m,.95),'hold'),
    point(-3,'Bring the gift','Abigail asked David to give the provisions to his young men.'),
    point(0,'Plead for the household','Abigail: When the LORD makes you ruler, do not have needless bloodshed on your conscience. (1 Samuel 25:30–31, retold)'));
 }
 if(k==='mercy'){
   if(people[1])people[1].x=3;
   else person('Abigail-at-peace',3,0,-1.2,0x0e7490,true);
   const men=Array.from({length:5},(_,i)=>actor('soldier'+i,-2-i*1.2,0x863e29));
   const gift=draw('bread',2,.15,.6);
   q.motion.push(()=>{if(q.turn>1)gift.position.x=people[0].x+.65;});
   start(point(0,'Halt the armed men','David: “Blessed be the LORD God of Israel, which sent thee this day to meet me” (1 Samuel 25:32).',()=>men.forEach(m=>m.rotation.y=-1.3)),
    point(1,'Receive the gift','David thanked Abigail for keeping him from bloodshed and revenge. He sent her home in peace.'),
    point(-5,'Lead the men away','David spared the household.',()=>men.forEach(m=>drift(m,-13))));
 }
 if(k==='nabalHome'){
   feast(4);const nabal=actor('Nabal',5,0x9f5045);
   const dawn=oval(-7,4,-6,.85,.85,.85,0xffd47c);dawn.visible=false;
   start(point(-3,'Wait until morning','When the wine had worn off, Abigail went to speak to Nabal.',()=>{
      dawn.visible=true;scene.background.setHex(0xefbc91);sun.intensity=1;
   }),point(4,'Tell Nabal what happened','Abigail told him everything. His heart failed and he became like a stone. About ten days later the LORD struck Nabal and he died.',()=>pitch(nabal,.68)),
    point(-4,'Hear David’s message','David thanked the LORD for keeping him from doing wrong. He sent for Abigail. She agreed to go and became his wife.'));
 }
 if(k==='eagleWings'){
   draw('tent',5,0,-2);draw('tent',-5,0,-2);
   if(people[1])people[1].x=3;
   else actor('Elder',3,0x6a4b32);
   start(point(1,'Bring the LORD’s words to the elders','Moses: If you obey the LORD and keep his covenant, you will be his treasured people, a kingdom of priests and a holy nation.'),
     point(1,'Answer together','Israelites: We will do all that the LORD has said!'),
     point(-4,'Report the people’s answer','Moses took their answer back to the LORD. God told him to prepare the people and mark a boundary.'));
 }
 if(k==='thirdDay'||k==='standFar'){
   for(let i=0;i<3;i++){
     const peak=mesh('sinaiPeak',()=>new T.ConeGeometry(1,1,8),i===1?0x534850:0x786057,5+i*2,1,-6);
     peak.scale.set(3.8,i===1?7.8:5,2.2);
   }
   clouds(0x46435b,4.2);
   for(let i=0;i<4;i++)post(6,.62,-2.8+i*1.7,.093,1.24,wood);
   box(6,1,0,.09,.09,5.55,0xe3b97d);
   draw('tent',-7,0,-2);
   const camp=[-6,-4.6,-3.2].map((x,i)=>actor('camp'+i,x,[0x39577c,0x8e4e35,0x657749][i],i===1?.72:.98));
   if(k==='thirdDay'){
     q.motion.push(()=>{
       for(const [i,m] of camp.entries()){
         const to=Math.max(-6+i*1.4,Math.min(1.6,people[0].x)-4.5+i*1.35);
         const d=to-m.position.x;
         m.position.x+=Math.min(1,q.delta*4)*d;m.rotation.y=1.24;
         api.posePerson(m,{dt:q.delta,stride:Math.min(1,Math.abs(d)),expression:'worry'});
       }
     });
     start(point(-3,'Gather the families','Moses led the people out to meet God. They stood at the foot of the mountain.'),
       [3,'Stand together below the rope','The trumpet grew louder and louder. Moses spoke and God answered him. Only those God called could go up.',null,'hold']);
   }else{
     if(people[1])people[1].x=-2;
     people[0].x=3;
     start(point(-.2,'Listen to the people','Israelites: Moses, speak to us yourself and we will listen. If God speaks to us, we will die!'),
       point(-.2,'Answer their fear','Moses: Do not be afraid. God has come to test you, so you will fear him and keep from sinning.'),
       point(3,'Turn toward the cloud','The people stayed far away. Moses drew near the thick darkness where God was. Later God called him up for forty days and nights.'));
   }
 }
 if(k==='broken'||k==='tablets'){
   const altar=group(4,0,-2);
   for(let j=0;j<2;j++)box(0,.29+j*.54,0,2.9,.53,1,0x966842,altar);
   const stones=[-1,1].map(s=>box(-4+s*.43,1.12,-1,.79,1.19,.22,0xc8b498));
   if(k==='broken'){
     const calf=group(4,1.15,-2);const gilded=box(0,.75,0,.22,.22,.22,gold,calf).material;const idol=api.animalMesh('ox');cast.set('sinaiCalf',idol);idol.scale.setScalar(.88);idol.rotation.y=-1.1;calf.add(idol);calf.traverse(o=>{if(o.material)o.material=gilded;});
     if(people[1])people[1].x=-2;
     else actor('Joshua',-2,0x47674b);
     stones.forEach(m=>m.scale.multiplyScalar(.69));
     q.motion.push(()=>{if(q.turn<3)stones.forEach((m,i)=>m.position.set(people[0].x+(i?1:-1)*.57,.69,people[0].m.position.z+.44));});
     start(point(-4,'Listen with Joshua','Joshua: It sounds like war in the camp!'),
       point(-4,'Answer Joshua','Moses: I hear singing, not the sound of victory or defeat. (Retold)'),
       point(4,'See the calf and dancing','Moses burned with anger. He threw down the tablets and broke them at the foot of the mountain.',()=>stones.forEach((m,i)=>{m.position.set(3+i,.18,0);m.rotation.z=i?1.4:-1.4;})));
   }else{
     clouds(white,3.7);
     start(pair(-4,'Cut two tablets like the first','Moses went up alone as the LORD commanded. God proclaimed his name, his mercy, and his justice.'),
       point(4,'Hear the covenant renewed','The LORD renewed the covenant. Moses came down with the tablets. His face shone because he had spoken with the LORD.'));
   }
 }
 if(k==='silver'){
   challenger('Demetrius',4,0x8a3444);draw('table',2,0,-1);
   for(let j=0;j<3;j++){
     for(const s of [-1,1])post(1.3+j*.67+.17*s,1.11,-1,.065,.55,0xc4cfde);
     box(1.3+j*.67,1.46,-1,.6,.14,.45,0xe0e6eb);
   }
   start(point(3,'Hear the silversmith’s complaint','Paul taught that gods made by hands are no gods. Demetrius feared for their trade and the reputation of Diana’s temple.'),
    pair(-6,'Follow the noise into town','The craftsmen were furious. The city filled with confusion and people rushed into the theater.'));
 }
 if(k==='warnPaul'){
   if(!people[1])actor('Paul',2,0x7c2d12);
   draw('gate',6,0,-2);
   start(point(.35,'Stand in Paul’s way','The disciples would not let Paul enter the crowd.'),
    point(.35,'Turn back as Paul','Even some officials of Asia who were friends of Paul sent word begging him not to go into the theater.'),
    pair(-5,'Turn away from the gate','Paul stayed outside. Now see what happened to Gaius and Aristarchus inside.'));
 }
 if(k==='uproar'||k==='hearing'){
   choir(13);for(let i=0;i<3;i++)box(0,.18+i*.37,-3-i,21,.36,.96,0xba885c);
   if(k==='uproar')start(pair(-4,'Find one another in the crowd','Alexander tried to speak. When the crowd recognized him as a Jew, they shouted him down.'),
    station(4,'Stay close through the shouting','The cries went on and on. The city was in danger of being charged with rioting.',null,'hold'));
   else start(pulse(-4,'Call for quiet','The clerk said these men had neither robbed temples nor spoken against their goddess.'),
    choice(5,['Start a fight','Use the courts','Shout louder'],'Where did he send complaints','The courts were open. There was no excuse for the uproar. The clerk dismissed the assembly.',()=>{for(const [name,m] of cast)if(name.startsWith('choirhearing'))drift(m,m.position.x<0?-15:15,.42);}));
 }
 if(k==='riders'){
   const mounts=[white,0xb02f29,0x302739,0xb0be94].map((c,i)=>{
     const g=group(11,0,-1.6);
     oval(0,1,0,1,.43,.44,c,g);
     oval(-.78,1.44,0,.29,.65,.31,c,g).rotation.z=.42;
     oval(-1.17,1.88,0,.45,.23,.26,c,g);
     for(const side of [-1,1])for(const z of [-.23,.23])post(.62*side,.48,z,.09,.96,c,g).rotation.z=side*.24;
     const r=actor('rider'+i,0,0x755444,.79);g.add(r);r.position.set(.05,1.24,0);
     g.visible=false;return g;
   });
   start(...['A white horse. Its rider had a bow and a crown and went out conquering.','A red horse. Its rider took peace from the earth and people killed one another.','A black horse. Its rider held scales. Even a little grain cost a day’s wages.','A pale horse. The rider was Death and Hell followed. They were given authority over a fourth of the earth.'].map((text,i)=>
     point([-5,-1,3,6][i],'Look at seal '+(i+1),text,()=>{mounts[i].visible=true;drift(mounts[i],-13,.39);})));
 }
 if(k==='justice'){
   draw('altar',-4,0,-1);const moon=oval(5,3,-2,.9,.9,.9,white);
   start(point(-4,'Hear the answer','They received white robes and were told to rest a little longer. Others would also be killed.'),
    point(5,'Look up at the sixth seal','The earth shook. The sun went dark and the moon looked like blood. People hid. Who could stand?',()=>{q.shake=age;moon.material=box(0,-6,0,.1,.1,.1,0xbc4738).material;}),
    point(0,'Listen before the winds blow','Four angels held back the winds until the servants of God were sealed.'));
 }
 if(k==='palmsVision'){
   choir(13,white);
   for(let j=-6;j<=6;j++)for(const d of [-1,1])oval(j*1.42+d*.19,2.25,-2,.16,.62,.13,leaf).rotation.z=d*.48;
   start(harmony(-3,'Join the praise','People of every nation and language stood in white with palms. They declared that salvation belongs to God and the Lamb.'),
    pair(4,'Follow the elder’s question','Who are these people in white? Walk among the palms and listen to the answer.'));
 }
 if(k==='dreamCell'){
   for(let j=-9;j<=9;j+=2)post(j,2,-2,.1,4,wood);
   guest('Cupbearer',-3);guest('Baker',4,0x417187);
   for(let i=0;i<3;i++){
     const x=-3+(i-1)*1.3;
     box((x-3)*.5,1.16,-1.7,.13,Math.hypot(2.3,x+3),.15,wood).rotation.z=-Math.atan2(x+3,2.3);
     for(const side of [-1,1])oval(x+side*.26,2.39,-1.52,.36,.16,.12,leaf).rotation.z=side*.43;
     for(let row=0;row<3;row++)for(let j=0;j<3-row;j++)
       oval(x+(j-1+row/2)*.225,2.12-row*.206,-1.38,.146,.14,.13,j%2?0x72366e:0x552650);
     const y=i*.72;
     for(let j=0;j<4;j++)post(5,y+.11+j*.126,-.95,.56+.057*j,.135,j%2?0x9e6333:0xce955b);
     const bread=draw('bread',5,y+.39,-.95);bread.scale.setScalar(.72);
   }
   const bird=draw('dove',6,2.6,-.7);q.motion.push(t=>bird.position.y=2.6+.26*Math.sin(t*3));
   start(point(-3,'Count the vine branches','Three branches. In three days the cupbearer would serve Pharaoh again. Joseph asked him to remember him.'),
    point(5,'Count the baskets','Birds ate from three baskets. In three days Pharaoh would have the baker killed. Both dreams came true.'));
 }else if(k==='pledge'){
   guest('Simeon',-4);guest('Jacob',5);
   draw('house',6,0,-2.6);
   const sacks=draw('grain',-2,0,.7);
   q.motion.push(()=>{if(q.turn)sacks.position.x=people[0].x+.85;});
   start(point(-3,'Leave Egypt with grain','Back home their sacks still held their money. Jacob feared losing Benjamin as well as Joseph and Simeon.'),
    point(5,'Give Jacob your word','When the grain ran out, Judah promised to answer for Benjamin himself. Jacob sent them back with gifts and twice the money.'));
 }else if(k==='searchSacks'){
   const cup=group(6,.35,-.4);
   const silver=0xc3d9ed;
   post(0,.06,0,.36,.11,silver,cup);post(0,.37,0,.085,.59,silver,cup);
   oval(0,.79,0,.52,.42,.5,silver,cup);
   post(0,1,0,.51,.11,0xeff7ff,cup);post(0,1.07,0,.43,.04,0x546378,cup);cup.visible=false;
   const bags=[-5,-1,3,6].map(x=>{
     const sack=group(x,0,-.45);
     oval(0,.63,0,.76,.69,.44,0xbaa072,sack);
     post(0,1.19,0,.38,.21,0x6d4932,sack);
     post(0,1.4,0,.46,.21,0xc6a975,sack);
     for(let n=-2;n<=2;n++)oval(n*.15,1.56-.025*n*n,0,.093,.068,.08,gold,sack);
     return sack;
   });
   start(...bags.map((bag,i)=>point(bag.position.x,i===3?'Open Benjamin’s sack':'Check the next sack',[
    'The oldest opened his sack. No cup.','The search continued. No cup here either.','Only the youngest remained.','The silver cup! The brothers tore their clothes in grief. Every one of them went back with Benjamin.'
   ][i],()=>{bag.rotation.z=-1.38;if(i===3)cup.visible=true;})));
 }else if(k==='substitute'){
   // Genesis 44:18–34. Judah offers himself. No exchange takes place.
   const governor=actor('Joseph',5.9,0x754578,1.12);
   governor.rotation.y=-1.26;
   q.younger=people[1]?.m||actor('Benjamin',1.6,0xad6755);
   if(people[1])people[1].x=1.6;
   for(let i=2;i<4;i++){
     const x=-4-(i-2)*1.65;
     if(people[i])people[i].x=x;
     else actor(i===2?'Reuben':'Simeon',x,0x396555).rotation.y=1.15;
   }
   box(2.35,.018,0,8,.035,2.4,0x9b3941);
   for(const z of [-1.1,1.1])box(2.35,.041,z,8,.035,.08,gold);
   const pedestal=group(7.4,0,-1.2);
   post(0,.52,0,.43,1.04,0xd6a35f,pedestal);
   post(0,1.1,0,.58,.14,gold,pedestal);
   post(0,1.36,0,.1,.38,0xb5d6db,pedestal);
   post(0,1.68,0,.37,.34,0xe7f6ff,pedestal);
   post(0,1.86,0,.31,.04,0x445562,pedestal);
   start(point(-.1,'Ask to speak to Joseph','Judah explained that their father loved Benjamin. Losing him would break his heart.',()=>{
       governor.rotation.y=-1.52;
       if(!people[1])drift(q.younger,-2.5,1.45);
     }),
     point(3.85,'Offer to stay in his place','Judah offered to be Joseph’s slave so Benjamin could go home. He had kept his promise to his father.',()=>{
       pitch(governor,.44);pitch(people[0].m,.28);
     }));
 }else if(k==='eliab'){
   draw('tent',-6,0,-3);
   const brother=q.elderBrother=actor('Eliab',-2,0x934e37,1.16);
   brother.rotation.y=-1.2;
   const runner=people[1]?null:actor('messenger',4,0x365479);
   if(people[1])people[1].x=4;
   const king=q.hearsWord=actor('Saul',8,0x553778,1.15);
   post(8,1.89,-1.15,.45,.24,gold);
   start(point(-3,'Face Eliab','Eliab: Why did you come down here? Who has those few sheep? You just came to watch the battle!'),
     point(-3,'Answer as David','David: What have I done now? I only asked a question.'),
     point(4,'Turn and ask another soldier',runner?'The soldiers gave David the same answer. His words reached King Saul, who sent for him.':'The soldiers gave the same answer. Word of David’s questions was on its way to the king.',()=>{
       if(runner)drift(runner,6.6);
       if(runner)king.rotation.y=-1;
     }),
     point(7,'Volunteer before Saul','David: No one should lose heart because of him. I will go and fight this Philistine.',()=>king.rotation.y=-1));
 }else if(k==='weighArmor'){
   if(!present('Saul'))draw('king',-4,0,-1);
   const gear=draw('armor',-4,0,1),helm=post(-4,1.7,0,.46,.38,0x777e8e);
   q.motion.push(()=>{if(q.turn===1){const a=people[0];move(gear,a.x+.25,.12,a.m.position.z+.33);move(helm,a.x,1.75,a.m.position.z);}});
   start(point(-4,'Try the helmet and armor','David tried to walk. He had never used these before.'),
    point(2,'Take the armor off','He left the armor behind. With his staff, bag and sling he went to the brook.',()=>{move(gear,3,0,-1);move(helm,2,.25,-1);}));
   q.speed=()=>q.turn===1?2.6:6;
 }else if(k==='hyssop'){
   const door=draw('gate',0,0,-1.8);door.scale.x=1.55;
   for(const side of [-1,1]){
     box(side*4.36,1.53,-2.3,4.11,3.06,1.6,0xc3946b);
     box(side*4.36,3.18,-2.3,4.35,.24,1.9,0xe2b383);
     box(side*4.24,1.75,-1.46,1.2,.98,.11,0x573a32);
     for(let i=-1;i<=1;i++)post(side*4.24+i*.3,1.75,-1.32,.044,1.08,wood);
     box(side*4.24,1.24,-1.2,1.42,.11,.62,0xd2a372);
   }
   box(0,1.26,-1.9,3.26,2.58,.26,0x452525);
   for(let j=0;j<7;j++)box(-1.35+j*.45,1.26,-1.71,.417,2.51,.12,0x754934);
   for(const h of [.46,2.08])box(0,h,-1.58,3.2,.15,.12,wood);
   const bowl=draw('bowl',-6.65,0,-1.08);bowl.scale.set(.78,.46,.78);
   post(-6.65,.51,-1.08,.5,.06,0x902632);
   const sprig=draw('reeds',-6.65,.52,-1.08);sprig.scale.setScalar(.44);
   q.motion.push(()=>{if(q.turn)move(sprig,(q.speaker||people[0]).x+.55,.77,1);});
   start(point(-6,'Dip the hyssop','The blood would be a sign on the houses.'),
    ...[-2,2,0].map((x,i)=>point(x,['Touch the left post','Touch the right post','Reach the top beam'][i],['One side marked.','Both doorposts marked.','The whole doorway was marked. The LORD promised to pass over them.'][i],
      ()=>{box(x,i===2?2.85:1.7,-.84,i===2?4.6:.43,i===2?.3:2,.12,0x902632);if(i===2)sprig.visible=false;})));
 }else if(k==='midnight'){
   passoverTable(1);fire(-4);draw('gate',6,0,-2);
   const shutter=box(7.8,1.32,-1.1,2.5,2.62,.16,wood);
   start(point(6,'Shut the door','The LORD passed over the marked homes. In Egypt the firstborn died, even Pharaoh’s son. A great cry rose in the night.',()=>shutter.position.x=6),
    station(0,'Wait together until morning','The Egyptians urged Israel to leave. After generations of slavery, the people were going free.',()=>{scene.background.setHex(0xfbb77c);sun.intensity=1;},'hold'));
 }else if(k==='wash'){
   const m=teacher(3);draw('bowl',2.51,.01,-.08).scale.set(1,.36,1);
   const waterDrops=Array.from({length:5},(_,j)=>oval(2.45,.4,.04,.038,.072,.038,0x9adcec));
   q.motion.push(t=>waterDrops.forEach((drop,j)=>{
     drop.visible=q.turn===3;
     drop.position.set(2.32+j*.068,.43+Math.abs(Math.sin(t*4+j*4))*.25,.18);
   }));
   const towel=box(2.45,.81,-.48,.32,.66,.16,white);
   start(point(1.3,'Ask Jesus as Peter','Peter: Lord, are you going to wash my feet? Jesus said Peter would understand later.'),
    point(-2,'Step back as Peter','Peter: You will never wash my feet! Jesus answered that unless He washed Peter, Peter could have no part with Him.'),
    point(1.3,'Return to Jesus','Peter: Lord, then wash my hands and my head too! Jesus said someone who had bathed needed only his feet washed.',()=>{pitch(m,.72);towel.position.y=.52;}),
    point(1.3,'Listen to your Teacher','Jesus washed their feet. If their Lord served them, they should serve one another too.',()=>{pitch(m,0);towel.position.y=.81;}));
 }else if(k==='betrayal'){
   teacher(0);feast(0);draw('gate',7,0,-2);
   const judas=actor('Judas',2,0x743b39),bread=draw('bread',0,1,.1);bread.scale.setScalar(.35);
   q.motion.push(t=>{if(q.turn===3){judas.position.x=Math.min(8,2+7*(age-q.departed));judas.visible=judas.position.x<7.5;}});
   start(point(-3,'Signal to the disciple beside Jesus','Peter motioned for the disciple Jesus loved to ask who it was.'),
    point(-3,'Ask who it is','Jesus would give the dipped piece of bread to the betrayer. He gave it to Judas Iscariot.',()=>bread.position.x=2),
    point(3,'Watch the door','Judas went out at once. It was night. The others had not understood why he left.',()=>{q.departed=age;bread.visible=false;scene.background.setHex(0x232743);sun.intensity=.5;}));
 }else if(k==='answerEli'||k==='understand'){
   const first=k==='answerEli';
   if(people[1])people[1].x=6;
   start(point(first?5:-6,first?'Find Eli by his bed':'Samuel hears his name again',first?'Eli had not called him. Samuel went back to lie down.':'Samuel ran to Eli a third time. Now Eli knew the LORD was calling the boy.'),
    point(first?-6:6,first?'Go back to bed':'Listen to Eli',first?'The LORD called a second time. Eli had not called.':'Eli told Samuel to lie down and tell the LORD that His servant was listening.'));
 }else // In a vision or solitary account the family sees events as readers.
 if(k==='offerings'){
   const sheep=draw('sheep',-3,0,-1);
   actor('Cain',5,0x805745);draw('grain',4,0,-.6);
   start(point(-3,'Visit Abel’s flock','Abel brought the firstborn of his flock and their fat portions. The LORD looked with favor on Abel and his offering.',()=>sheep.position.x=-2),
     point(4,'Look at Cain’s harvest','Cain brought produce from the ground. God did not accept Cain and his offering. Cain became furious.'));
 }else if(k==='emptyField'){
   draw('sheep',-4,0,-2);const c=actor('Cain',4,0x805745);
   start(point(-4,'Where is Abel?','Cain claimed not to know. But his brother’s blood cried out to God from the ground.'),
     point(4,'Watch Cain leave','The ground would no longer yield its strength to Cain. God marked him so no one would kill him. Cain went away. Generations later the earth was full of violence.',()=>c.visible=false));
 }else if(k==='wrestle'){
   const man=actor('stranger',0,0xad684a);
   q.motion.push(t=>{man.position.x=people[0].x+.8;man.position.z=.45;man.rotation.y=-1.4;pitch(man,.25+.11*Math.sin(t*5));});
   start(station(-3,'Stay close until dawn','Jacob would not let go without a blessing. The man asked his name.',()=>scene.background.setHex(0xd8867a),'balance'),
    point(0,'Give your name','Jacob received a new name, Israel. He had struggled with God and men. The man blessed him there.',()=>{sun.intensity=1;scene.background.setHex(0xffd596);}));
 }else if(k==='brothers'){
   const esau=guest('Esau',5);
   if(people[1])people[1].x=5;
   q.speed=()=>3.2;
   q.motion.push(t=>{const p=people[0];pitch(p.m,q.turn?.08:.32*Math.abs(Math.sin(t*4)));});
   start(point(-2,'Bow before Esau','Jacob bowed seven times as he approached. Esau ran to him.'),
     point(4,'Meet your brother','Esau embraced him and kissed him. Both brothers wept. Years later Jacob’s son Joseph would be taken to Egypt.',()=>{if(esau)move(esau,4.6,0,.47);else move(people[1].m,4.6,0,.47);}));
 }else if(k==='springCamp'){
   water();
   const troops=Array.from({length:9},(_,j)=>actor('company'+j,j*1.7-7,0x595e82));
   start(point(-4,'See who goes home','The fearful left. Ten thousand remained. Still too many!',()=>troops.slice(0,4).forEach(m=>m.visible=false)),
    point(3,'Watch how they drink','The LORD chose the three hundred who lapped water from their hands. The rest went home.',()=>troops.slice(6).forEach(m=>m.visible=false)));
 }else if(k==='torches'){
   const xs=[-5,0,5];
   for(const x of xs)draw('tent',x,0,-3);
   const jars=xs.map(x=>{
     const jar=group(x,0,0);oval(0,.92,0,.69,.86,.69,0xbe6b3a,jar);post(0,1.69,0,.38,.23,0xdf985a,jar);
     draw('horn',x+1,0,-.6);return jar;
   });
   start(...xs.map((x,i)=>station(x,'Sound the trumpet on gold',[
     'Gideon and his company sounded their trumpets and smashed the jars.',
     'The other companies followed. Torches in their left hands, trumpets in their right!',
     'They stood their ground. The LORD turned the enemy swords against each other. The army fled.'
   ][i],()=>{jars[i].visible=false;fire(x);api.bell?.((i+1)%3);},'beat')));
 }else if(k==='loyal'){
   const n=guest('Naomi',-3),o=guest('Orpah',-6);
   draw('house',6,0,-2);
   q.motion.push(()=>{if(n&&q.turn)n.position.x=people[0].x+.92;});
   start(point(-4,'Stay with Naomi','Orpah kissed Naomi goodbye. Ruth clung to her. Naomi’s people would be her people, and Naomi’s God her God.',()=>{if(o)o.visible=false;}),
     point(5,'Reach Bethlehem','They arrived at the start of barley harvest. Naomi was bitter with grief. Ruth went to gather grain for them.'));
 }else if(k==='redeem'){
   draw('gate',0,0,-2);actor('relative',4,0x894339);
   const sandal=oval(4,.19,.45,.59,.11,.29,wood);
   start(point(4,'Hear the closer relative','Before ten elders he declined to redeem the property. He took off his sandal to confirm the agreement.',()=>sandal.position.y=1.24),
    point(-2,'Witness the agreement','Boaz bought the family property and took Ruth as his wife. They had a son named Obed.',()=>sandal.position.x=-2));
 }else if(k==='altar'){
   const stones=Array.from({length:12},(_,i)=>oval((i%4-1.5)*.77,.21+Math.floor(i/4)*.4,-1,.45,.25,.5,0x847270));
   stones.forEach(m=>m.visible=false);
   const trench=oval(0,.05,-.8,3.8,.06,1.58,0x664630);
   const pitchers=[-5,5].map(x=>draw('bowl',x,0,-1));
   start(point(0,'Rebuild with twelve stones','One for each tribe. Elijah dug a trench, laid out the wood and put the pieces of the bull on it.',()=>{
     stones.forEach(m=>m.visible=true);for(let i=-1;i<2;i++)box(i,1.35,-1,.88,.33,.63,wood);
     oval(0,1.73,-1,1.5,.29,.53,0x853735);
   }),...[-5,5,-5].map((x,i)=>station(x,'Pour four jars · '+(i+1)+' of 3',['Water soaked the offering.','Again they poured four jars.','A third time! Water ran around the altar and filled the trench.'][i],()=>{
     pitchers[i%2].rotation.z+=1.22;trench.material=paints.get(0x4082a6);trench.scale.x=2+i;
   },'hold')));
 }else if(k==='rain'){
   const a=actor('Elijah',-2,0x816428);pitch(a,.55);
   const altar=draw('rock',0,0,-1);const cloud=draw('cloud',6,1,-3);cloud.visible=false;
   start(point(-2,'Listen to Elijah pray','The LORD sent fire. It consumed the offering, wood, stones, dust and water. The people fell down and confessed the LORD is God.',()=>{altar.visible=false;for(let x=-1;x<=1;x++){fire(x);}}),
    point(5,'Look toward the sea','Elijah ordered the prophets of Baal seized and killed them at the Kishon. Later, on his seventh look, the servant saw a little cloud. Heavy rain came.',()=>{cloud.visible=true;scene.background.setHex(0x607590);}));
 }else if(k==='baptism'){
   water();const m=teacher(1),dove=draw('dove',1,4,-1);
   dove.visible=false;
   q.motion.push(()=>{if(q.turn===2)dove.position.y=Math.max(1.54,4-(age-q.lift)*2);});
   start(point(1,'Stand with John in the river','John baptized Jesus. As Jesus came up from the water, heaven opened.',()=>m.position.y=-.56),
    point(1,'Look up','The Spirit of God descended like a dove. A voice from heaven declared Jesus His beloved Son, in whom He was well pleased.',()=>{m.position.y=0;q.lift=age;dove.visible=true;sun.intensity=1.5;}));
 }else if(k==='scripture'){
   teacher(-8);
   draw('rock',-5,0,-1);draw('tower',5,0,-1);post(0,1.12,-1,.91,.42,gold);
   for(let i=-2;i<=2;i++)post(i*.36,1.52,-1,.12,.52,gold);
   oval(0,1.2,-.1,.15,.15,.1,0xc43f3c);
   q.answers=['Word of God','Do not test God','Worship God alone'];
   start(...[-5,5,0].map((x,i)=>station(x,[
    'Make bread from stones','Jump off the temple','Bow for the kingdoms'
   ][i],[
    'Jesus answered from Deuteronomy 8:3. Life depends on every word from God as well as bread.',
    'The devil even quoted Scripture. Jesus replied from Deuteronomy 6:16. Do not put the LORD to the test.',
    'Jesus answered from Deuteronomy 6:13. Worship God and serve Him alone. The devil left and angels came to care for Jesus.'
   ][i],()=>{if(i===2){actor('angel1',-6,white);actor('angel2',-4,white);}},'match')));
 }else if(k==='sisters'){
   const master=teacher(-3);master.rotation.y=-1;draw('house',5,0,-2);
   const mary=q.waitingMary=present('Mary')?null:person('Mary',5,0,-1,0x994c56,true);
   if(people[1])people[1].x=5;
   q.master=master;
   start(point(-4,'Tell Jesus about Lazarus','Martha: Lord, if you had been here, my brother would not have died.'),
    point(-4,'Listen to His promise','Jesus: Your brother will rise again.'),
    point(-4,'Answer as Martha','Martha: I know he will rise again on the last day.'),
    point(-4,'Listen to Jesus','Jesus: I am the resurrection and the life. Whoever believes in me will live, even though they die. Do you believe this?'),
    point(-4,'Tell Him what you believe','Martha: Yes, Lord. I believe you are the Christ, the Son of God.'),
    point(4,'Call Mary quietly','Martha: The Teacher is here and is asking for you.',()=>{if(mary?.visible)drift(mary,2);}));

 }else if(k==='weep'){
   const m=teacher(-4),stone=q.stone=draw('stone',5,0,-.6);
   tree(-8,-3);tree(-1,-4);
   m.rotation.y=-1;
   q.motion.push(()=>{
     if(!q.turn)return;
     const guide=people.reduce((a,b)=>a.x>b.x?a:b);
     const target=Math.min(2,Math.max(-4,guide.x-1.38));
     const step=Math.min(6*q.delta,Math.max(0,target-m.position.x));
     m.position.x+=step;
     const walking=step>.001;
     if(walking)m.rotation.y=1;
     api.posePerson(m,{dt:q.delta,stride:walking?.83:0,headPitch:m.position.x<-3?.36:.05,expression:'worry'});
   });
   start(point(-5,'Mary · Speak to Jesus','Mary: Lord, if you had been here, my brother would not have died.'),
    point(-5,'Stay beside Jesus','Jesus asked where they had laid Lazarus. They invited Him to come and see. Jesus wept. The people saw how much He loved Lazarus.'),
    point(3,'Lead Jesus to the tomb','Jesus asked them to take away the stone. Martha warned Him about the smell after four days. He reminded her of God’s glory.'),
    station(4,'Roll away the stone','They took away the stone. Jesus looked up.',null,'roll'));
 }else if(k==='unbind'){
   const master=teacher(-4);master.rotation.y=1.2;
   const l=actor('Lazarus',4,0x637a8b);
   const cloth=q.bands=[.27,.56,.84,1.12,1.49].map(y=>post(0,y,0,.45,.24,white));
   q.motion.push(()=>{
     if(!q.called&&age>=1.25){
       q.called=true;$('div').textContent='Jesus: Lazarus, come out!';
       if(Speech.on())Speech.say('Lazarus, come out!','Jesus');
     }
     api.posePerson(master,{dt:q.delta,talking:age>=1.25&&age<2.45});
     const t=S.gentleMotion?1:Math.max(0,Math.min(1,(age-2.5)/2));
     l.visible=age>2.5;l.position.set(5-t*3,0,-.8+t*.5);l.rotation.y=-1;
     cloth.forEach((m,i)=>{m.visible=l.visible&&i>=q.turn*3;move(m,l.position.x,m.position.y,l.position.z);});
     if(l.visible&&t<1)api.posePerson(l,{dt:.016,stride:.7});
   });
   q.until=4.5;q.waitLabel='Watch the tomb · Jesus calls Lazarus';
   start(station(.35,'Free his hands and feet','The dead man had come out alive! Jesus told them to unwrap him and let him go.',null,'unwind'),
    station(3.6,'Unwrap the cloth','Many believed in Jesus. Others reported what happened. From that day the leaders plotted to kill Him.',null,'unwind'));
 }else if(k==='colt'||k==='palms'){
   const parade=k==='palms',m=group(parade?-7:3,0,-1.35);
   oval(0,.92,0,1.03,.45,.41,0x82736c,m);
   for(const d of [-1,1]){
     for(const side of [-1,1])post(.61*d,.4,.23*side,.09,.83,0x59463f,m);
     oval(.96,2,d*.16,.092,.35,.1,0x5e4b43,m).rotation.z=-.13;
     oval(1.23,1.62,.27*d,.045,.065,.04,black,m);
   }
   oval(.85,1.32,0,.32,.54,.32,0x82736c,m);
   oval(1.16,1.57,0,.47,.31,.31,0x82736c,m);
   oval(1.48,1.48,0,.24,.21,.28,0xe3c49f,m);
   if(!parade){
     actor('owner',5,0x62548b);const rope=box(2,1,0,2,.065,.065,wood);
     q.motion.push(()=>{if(q.turn)m.position.x=people[0].x+1.5;});
     start(point(3,'Untie the colt','The owners asked why. The disciples explained that the Lord needed it.',()=>rope.visible=false),
       point(-4,'Bring the colt to Jesus','They put their cloaks on the colt and seated Jesus on it.'));
   }else{
     for(let i=0;i<8;i++){
       const x=-8.3+i*1.85;
       const m=person('welcome'+i,x,0,-2.8,[0xac6440,0x685287,0x398483,0x5b753a][i%4],i%2===0,.82);
       const branch=group(x+.46,1.04,-2.52);
       box(0,.8,0,.05,1.88,.05,leaf,branch);
       for(let j=0;j<6;j++)for(const side of [-1,1]){
         oval(side*.2,.45+j*.225,0,.093,.39-j*.026,.045,j%2?0x477c36:0x79a342,branch).rotation.z=-side*.74;
       }
       q.motion.push(t=>{branch.rotation.z=.33*Math.sin(t*2+i);api.posePerson(m,{dt:.016,cheer:true});});
     }
     const rider=teacher(-7);rider.rotation.y=1.35;
     q.motion.push(()=>{m.position.x=Math.min(6,-7+age*1.15);
       const stride=S.gentleMotion||m.position.x>=6?0:Math.sin(age*7);
       m.children.filter(a=>a.geometry?.type==='CylinderGeometry').forEach((leg,i)=>leg.rotation.z=(i%2?1:-1)*stride*.24);
       move(rider,m.position.x,1.14+.05*Math.abs(stride),-1.35);});
     draw('gate',7,0,-3);
     start(...[-4,0,4].map((x,i)=>station(x,'Spread a cloak and wave',[
       'The disciples praised God for the mighty works they had seen.',
       'Some Pharisees wanted the disciples silenced. Jesus said the stones would cry out if they kept quiet.',
       'As Jerusalem came into view, Jesus wept over the city. He knew the destruction that would come.'
     ][i],()=>{box(x,.06,-1,2.8,.08,1.6,[0x904356,0x27687c,0xc87948][i]);draw('reeds',x,.95,.5);},'beat')));
   }
 }else if(k==='damascusLight'){
   arch(6,0xb99975);
   const letter=draw('scroll',-4,0,-1);letter.scale.setScalar(.38);
   const shaft=group(0,0,-1.55);
   // Soft overlapping cones keep the light steady, even in gentle motion.
   const glow=new T.MeshBasicMaterial({color:0xfff3ad,transparent:true,opacity:.16,depthWrite:false});
   paints.set('damascusGlow',glow);
   for(let i=0;i<7;i++){
     const ray=mesh('roadLight',()=>new T.CylinderGeometry(.36,1,10,24),white,0,5,0,shaft);
     ray.scale.set(.66+i*.45,1,.45);ray.material=glow;
   }
   for(let i=0;i<3;i++){
     const pool=oval(0,.065,1.53,1.4+i*.56,.07,1+i*.46,white,shaft);
     pool.material=glow;
   }
   shaft.visible=false;
   q.motion.push(()=>{
     shaft.position.x=people[0].x;
     if(q.turn===1)letter.position.set(people[0].x+.65,.72,people[0].m.position.z+.31);
     const fallen=q.turn>=2&&q.turn<q.actions.length;
     const traveler=people[0].m;
     traveler.userData.storyActor.body.rotation.x=fallen?1.25:0;
     if(fallen)traveler.position.y=-.18;
   });
   start(point(-4,'Take the letters','Saul and his companions set out for Damascus.'),
     point(0,'Approach the city','Suddenly a light from heaven surrounded Saul. He fell to the ground and heard a voice.',()=>{letter.visible=false;shaft.visible=true;}),
     point(0,'Listen to the voice','Jesus: Saul, Saul, why are you persecuting me?'),
     point(0,'Answer from the ground','Saul: Who are you, Lord?'),
     point(0,'Listen','Jesus: I am Jesus, whom you are persecuting. Get up and go into the city. You will be told what to do.'),
     point(0,'Rise and reach for help','Saul opened his eyes. He could see nothing. His companions took him by the hand.',()=>{shaft.visible=false;people[0].m.position.y=0;}));
 }else if(k==='straight'){
   draw('house',4,0,-2);const saul=guest('Saul',4);
   if(people[1])people[1].x=4;
   const scales=[-.12,.12].map(x=>oval(4+x,1.55,-.65,.09,.05,.1,white));
   q.motion.push(()=>{
     const a=saul||people[1].m;
     scales.forEach((m,i)=>move(m,a.position.x+(i?-.12:.12),q.turn>=5?.06:1.5,a.position.z+.31));
     if(q.turn===4)api.posePerson(people[0].m,{dt:q.delta,grip:[[-.12,1.22,.7],[.18,1.31,.65]]});
   });
   start(point(-4,'Answer the Lord','The Lord sent Ananias to Judas’s house on Straight Street. A man named Saul of Tarsus was praying there.'),
     point(-4,'Tell the Lord your fear','Ananias: Lord, I have heard how much harm he did to your people. He has authority to arrest those who call on your name.'),
     point(-4,'Listen to the Lord’s answer','The Lord chose Saul to bear his name before Gentiles, kings and Israel. He would show Saul how much he must suffer for him.'),
     point(2.94,'Lay your hands on Saul','Ananias: Brother Saul, the Lord Jesus who appeared to you sent me so you may see again and be filled with the Holy Spirit.'),
     point(2.94,'Hear what followed','Something like scales fell from Saul’s eyes. He could see again! He rose and was baptized.'));
 }else if(k==='synagogue'){
   arch(-4,0xbda075);arch(6,0x947a5d);
   const listeners=[-5,-2].map((x,i)=>actor('hearer'+i,x,i?0x586a7b:0x73512a));
   q.guard=actor('watcher',6,0x89412e);q.guard.visible=false;
   q.motion.push(t=>{
     q.guard.position.x=S.gentleMotion?-3:2+Math.sin(t*1.9)*4.3;
     q.guard.rotation.y=Math.cos(t*1.9)>0?1.3:-1.3;
   });
   start(point(-3,'Speak about Jesus','Saul: Jesus is the Son of God!'),
     point(-3,'Hear their astonishment','The people remembered how Saul had attacked believers. Now he was proving that Jesus was the Christ.'),
     point(-3,'Learn about the plot','Many days later, Saul learned of a plot to kill him. His enemies watched the gates day and night. Our hiding route is imagined.',()=>{
       q.guard.visible=true;listeners.forEach((m,i)=>drift(m,-8+i));
     }),
     station(5,'Slip past the watchman','The disciples took Saul by night. They would lower him in a basket through an opening in the wall.',null,'watchGuard'));
 }else if(k==='vouch'){
   const saul=guest('Saul',-4);
   if(people[1])people[1].x=-4;
   for(const x of [4,6])actor('apostle'+x,x,x===4?0x396680:0x79432e);
   q.motion.push(()=>{if(saul&&q.turn)saul.position.x=Math.max(-4,people[0].x-1.1);});
   start(point(-4,'Go to Saul','Barnabas took Saul and brought him to the apostles.'),
     point(3,'Tell them about the road','Barnabas told them how Saul had seen the Lord, how the Lord spoke to him, and how boldly he preached in Damascus.'),
     point(3,'Stand together','Saul went about with the believers in Jerusalem and spoke boldly in the name of the Lord Jesus.'),
     point(-4,'See Saul on his way','When others tried to kill him, the brothers brought him to Caesarea and sent him to Tarsus. The church had peace and grew.'));
 }else if(k==='voiceAtGate'||k==='quietHand'){
   const outside=k==='voiceAtGate';
   // The courtyard is on the left. The voices can cross the closed gate.
   box(-4,2,-4,13,4,.4,0xae7852);
   for(let x=-9;x<=1;x+=2){
     box(x,4,-4,2.06,.25,.8,0xe2b47d);
     box(x,2.35,-3.7,1.12,1.5,.16,0x57362c);
     box(x,2.37,-3.58,.83,1.25,.12,0xffbf59);
     box(x,2.37,-3.45,.08,1.25,.08,wood);
   }
   for(const x of [-7,-5])clayJar(x,-2);
   const door=group(4,0,-.55);
   for(let i=-2;i<=2;i++)box(.24*i,1.26,0,.23,2.52,.35,0x704429,door);
   for(const y of [.42,2.1])box(0,y,.2,1.32,.17,.12,0xbb843f,door);
   oval(-.36,1.27,.22,.1,.1,.1,gold,door);
   box(4,2.72,-.6,2.24,.31,1,0xe8bf87);
   for(const side of [-1,1])box(4+side*.86,1.28,-1,.31,2.56,.53,0xe8bf87);
   if(!people[2])person('Mary at the gate',-6,0,-1.15,0x405677,true);
   if(!people[3])actor('Believer',-2,0x4e735f);
   if(outside){
     const peter=people[1]?.m||actor('Peter',5.6,0x37657f);
     q.speed=()=>q.turn===2||q.turn===5?8:6;
     q.knock=()=>{q.knockAt=age;Audio.sfx('knock');};
     if(people[1])people[1].x=5.6;
     if(people[2])people[2].x=-6;
     if(people[3])people[3].x=-2;
     people[0].x=-4;
     const marks=[-1,0,1].map(i=>box(4.8,2.2+.23*i,0,.34,.07,.08,gold));
     q.motion.push(()=>{
       const elapsed=age-(q.knockAt??0),flashing=q.turn<6&&elapsed<.55;
       marks.forEach(m=>m.visible=flashing);
       peter.rotation.y=-1.24;
       if(q.turn===6){
         // Pivot around the right post, then let Peter through.
         const open=S.gentleMotion?1:Math.min(1,q.wait/.44);
         door.rotation.z=0;
         door.rotation.y=-open*1.52;
         door.position.x=4.6-.6*Math.cos(door.rotation.y);
         door.position.z=-.55+.6*Math.sin(door.rotation.y);
         const walk=S.gentleMotion?1:Math.max(0,Math.min(1,(q.wait-.33)/.74));
         peter.position.x=q.fromGate+(3.66-q.fromGate)*walk;
         const player=people[1];
         if(player)player.x=player.shadow.position.x=player.band.position.x=peter.position.x;
         api.posePerson(peter,{dt:q.delta,stride:walk>0&&walk<1?1:0,expression:'calm'});
       }else if(!S.gentleMotion){
         door.rotation.z=flashing?.038*Math.sin(elapsed*34):0;
       }
     });
     const knock=q.knock;
     start(point(2.65,'Listen through the gate','Peter: It’s Peter! (Words imagined for our game.)',knock),
       point(2.65,'Recognize his voice','Rhoda recognized Peter’s voice! She was so glad she ran inside without opening the gate.'),
       point(-4,'Run back and tell them','Rhoda: Peter is standing at the gate!'),
       point(-4,'Hear their answer','Believers: You’re out of your mind!'),
       point(-4,'Insist it really is Peter','Rhoda kept saying it was true. They thought it was his angel. Peter kept knocking.',knock),
       point(2.65,'Open the gate together','They opened the gate. There stood Peter!',()=>{
         q.fromGate=peter.position.x;Audio.sfx('door');
       }));
   }else{
     door.visible=false;
     people[0].x=5;
     if(people[1])people[1].x=2.1;
     else actor('Rhoda',2.1,0xbe185d);
     if(people[2])people[2].x=-6;
     if(people[3])people[3].x=-2;
     start(point(-.8,'Raise your hand for quiet','Peter told them how the Lord had brought him out of prison.',()=>{
       q.motion.push(()=>api.posePerson(people[0].m,{dt:q.delta,grip:[[-.43,.8,.32],[.44,1.59,.24]],expression:'listen'}));
     }),point(-4,'Leave a message','Peter: Tell James and the brothers about this.'),
       point(6,'Leave for another place','Peter left. At daybreak the soldiers were in turmoil. Herod searched for Peter. He questioned the guards and ordered them put to death.'));
   }
 }else if(k==='chains'){
   for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
     if(Math.abs(i)<2&&j>=3)continue;
     box(1.93*i+.5*(j%2),.44+j*.88,-4,1.91,.855,1,(i+j)%2?0x595768:0x615e70);
   }
   for(let i=-4;i<=5;i++)post(i*.61,3.94,-4,.063,2.67,0x312e3b);
   const messenger=angel(1.65);
   const light=oval(1.65,1,-3.2,3,2.24,.1,0xffdc8b);
   light.material=light.material.clone();light.material.transparent=true;light.material.opacity=.21;
   paints.set('cellLight',light.material);
   for(const x of [-4,4])actor('soldier'+x,x,0x434869);
   const chain=Array.from({length:17},(_,i)=>mesh('link',()=>new T.TorusGeometry(.21,.04,6,12),0x777984,-3.2+i*.4,1,1));
   people[0].x=0;
   q.motion.push(()=>{if(q.turn){light.position.x=messenger.position.x=5;chain.forEach((m,i)=>m.position.y=Math.max(.18,S.gentleMotion?.18:1-(age-q.fell)*3));}});
   start(point(0,'Get up quickly','The chains fell from Peter’s hands. The angel told him to put on his belt and sandals.',()=>q.fell=age),
     point(5,'Wrap up in the cloak','Peter followed the angel. He thought it was a vision. Ahead were two guards and an iron gate.'));
 }else if(k==='question'){




   draw('tent',-3,0,-1);draw('tent',-7,0,-2);
   start(point(-3,'Step out of the tent','The LORD said Abram’s own son would be his heir.'),
    point(2,'Look toward heaven','Could Abram count the stars? God told him his descendants would be like them.'));
 }else if(k==='lastHandful'){
   draw('gate',3,0,-2);clayJar(-4,-1);
   const remaining=flourBowl(-1,-.8);remaining.scale.set(.31,.075,.27);
   if(people[1])people[1].x=3;
   else q.prophet=actor('Elijah',3,0x79452c);
   start(point(-4,'Go for water','Elijah: Please bring me a piece of bread too.'),
     point(-1,'Show the last handful','Widow: I have only a handful of flour and a little oil. My son and I will eat our last meal and die.'),
     point(1,'Listen to Elijah','Elijah: Do not be afraid. First make a little cake for me. Then make food for yourself and your son.'),
     point(1,'Hear the LORD’s promise','Elijah: The LORD says the flour and oil will last until he sends rain.'));
 }else if(k==='provision'){
   clayJar(3,-1);
   const meal=feast(0);meal.visible=false;
   const flour=flourBowl(-4,-1);
   const drop=oval(3,.87,-1,.15,.07,.15,gold);
   const day=(n,c)=>{scene.background.setHex(c);flour.visible=drop.visible=true;meal.visible=n>1;};
   start(point(-4,'Scoop flour','There was still flour in the jar.',()=>{flour.visible=false;}),
    point(3,'Pour the oil','The jug still held oil. She made bread for Elijah first. Then she and her son ate.',()=>{drop.visible=false;meal.visible=true;}),
    point(0,'Look again the next morning','There was enough for another meal!',()=>day(2,0xffc98a)),
    point(-4,'Check the same jar','Many days passed. The jar never ran out, just as the LORD had said.',()=>day(3,0x99ddee)));
 }else if(k==='upstairs'||k==='homecoming'){
   const up=k==='upstairs';
   for(let i=0;i<9;i++)box(-4+i,(i+1)*.12,-.28,1,(i+1)*.24,3.5,0xa97242);
   draw('bed',5,2.16,-1);box(5.8,1,-.28,3,2.32,3.5,wood);
   if(!people.some(a=>a.role==='Widow'))person('widow',-6,0,-1,0x91453a,true);
   const boy=person('son',0,0,0,0x4d8e99,true,.64);
   if(!up)people[0].x=5;
   if(people[1])people[1].x=-6.6;
   boy.rotation.z=up?1.57:0;
   q.stairs=true;
   q.child=boy;
   const arrival=point(up?5:-5,up?'Lay him on the bed':'Reunite the family',up?'Elijah laid the child on his own bed in the upstairs room.':'Elijah: “See, thy son liveth.” (1 Kings 17:23)',()=>{
     boy.position.set(up?5:-5.78,up?2.67:0,0);q.reunited=!up;
   });
   if(up)start(arrival);
   else start(arrival,point(-5,'Hear his mother','Widow: Now I know you are a man of God. The LORD’s word you speak is true. (1 Kings 17:24, retold)'));
 }else if(k==='prayer'){
   // The prayer takes place upstairs. Morning light arrives without any input.
   box(0,3,-2.4,23,7,.24,0x98684d);
   for(let i=-4;i<=4;i++)box(i*2.7,3,-2.1,.17,7,.24,0x6e432e);
   box(0,4.25,-1.93,23,.24,.3,wood);
   for(const x of [-4,4]){
     box(x,2.44,-1.93,2.18,2.72,.19,wood);
     const night=box(x,2.44,-1.8,1.92,2.45,.10,0x27385b);
     box(x,2.44,-1.87,1.92,2.45,.10,0xffc879);
     box(x,2.44,-1.65,.11,2.45,.15,wood);
     box(x,2.44,-1.65,1.94,.14,.15,wood);
     q.motion.push(()=>night.visible=age<4);
   }
   for(const x of [1.47,2.93])box(x,.16,-.4,.13,.35,.42,wood);
   draw('bed',2.2,0,-.38);const boy=person('son',2.79,.77,-.38,0x4d8e99,true,.62);
   people[0].x=.91;
   q.waitLabel='Elijah prays beside the child';
   boy.rotation.z=1.57;
   q.motion.push(()=>{
     if(age>4){
       boy.rotation.z=S.gentleMotion?0:Math.max(0,1.57-(age-4)*1.4);scene.background.setHex(0xf8bc80);
       if(!q.revived){q.revived=true;$('div').textContent='The LORD heard Elijah. Life returned to the child, and he lived!';if(Speech.on())Speech.say($('div').textContent);}
     }
   });
   q.until=5.2;
   start(point(1,'See the child alive','The LORD restored the child’s life.'));
 }else if(k==='witness'){
   guest('Paul',-5);guest('Silas',-2,0x345778);
   draw('gate',5,0,-2);
   actor('family',6,0x99588a,.92);actor('familyChild',7,0x328574,.68);
   start(point(-3,'Ask as the jailer','Jailer: Sirs, what must I do to be saved?'),
     point(0,'Answer together','Paul and Silas: Believe in the Lord Jesus, and you will be saved, you and your household.'),
     point(4,'Speak to the family','They spoke the word of the Lord to everyone in the house.'));
 }

 else if(k==='voice'){
   const m=q.master=teacher(-4);m.rotation.y=1;m.visible=false;
   const a=actor('angelA',4,white),b=actor('angelB',6,white);
   const mary=people[0];
   start(point(5,'Look inside the tomb','Angels: Woman, why are you crying?'),
    point(5,'Answer the angels','Mary Magdalene: They have taken my Lord away. I don’t know where they have put Him.',()=>{
      a.visible=b.visible=false;m.visible=true;mary.m.rotation.y=-1.2;
    }),
    point(1,'Look at the man Mary thinks is the gardener','Jesus: Woman, why are you crying? Who are you looking for?'),
    point(1,'Ask where the body is','Mary Magdalene: Sir, if you carried Him away, tell me where you put Him. I will take Him away.',()=>mary.m.rotation.y=1.2),
    point(1,'Listen to the stranger','Jesus: Mary!',()=>{m.rotation.y=1.2;}),
    point(-2.5,'Turn and answer Jesus','Mary Magdalene: Rabboni! Teacher!',()=>{mary.m.rotation.y=-1.2;}),
    point(-2.5,'Hear His message','Jesus: Go to my brothers. Tell them I am ascending to my Father and your Father, to my God and your God.'));
 }else if(k==='maryReports'){
   const listeners=[1,2,3].map(i=>{
     if(people[i]){people[i].x=1+i*1.55;return people[i].m;}
     return actor('listener'+i,1+i*1.55,[0x9f5632,0x28796b,0x72558f][i-1]);
   });
   draw('house',7,0,-2);
   q.motion.push(()=>listeners.forEach(m=>m.rotation.y=-1.15));
   start(point(1,'Speak as Mary','Mary Magdalene: I have seen the Lord!',()=>{
      listeners.forEach(m=>pitch(m,-.12));
    }),
    point(1,'Pass on Jesus’ message','Mary told the disciples what Jesus had said to her about going to His Father.',()=>listeners.forEach(m=>pitch(m,0))));
 }else if(k==='emmaus'){
   const m=teacher(-4);draw('house',7,0,-2);draw('scroll',0,.14,-1);
   q.motion.push(()=>{m.position.x=Math.max(-6,Math.min(5,people[0].x+1.3));m.rotation.y=-1;});
   start(point(-3,'Tell the traveler what happened','They told Him Jesus had been crucified. Now the tomb was empty.'),
     point(0,'Hear the Scriptures','Beginning with Moses and the prophets, He explained why the Christ had to suffer and enter His glory.'),
     point(6,'Ask Him to stay','Evening was near. The stranger went in with them.'));
 }else if(k==='supper'){
   const m=teacher(1),bread=feast(0);
   start(point(-1,'Sit at the table','He gave thanks and broke the bread.',()=>{bread.children.forEach((b,i)=>b.position.x+=(i-1)*.62);}),
     point(1,'Recognize Jesus','Their eyes were opened. They knew Jesus, and He vanished! They set out for Jerusalem that very hour.',()=>m.visible=false));
 }else if(k==='peace'){
   const m=teacher(0);m.visible=false;
   const fish=draw('fish',3,.35,-.6);draw('gate',-4,0,-1.6);
   start(point(-4,'Gather inside','Jesus stood among them and greeted them with peace. He showed them His wounds.',()=>m.visible=true),
     point(3,'Bring the fish','He ate in front of them. The risen Jesus was alive in His body.',()=>fish.position.set(0,.52,.15)));
 }else if(k==='thomas'){
   const m=teacher(2);m.visible=false;draw('gate',-5,0,-2);
   start(point(-4,'Hear the others’ report','Thomas said he needed to see the nail marks. Now Jesus stood before him.',()=>m.visible=true),
    point(2,'Come near','Thomas answered, “My Lord and my God.” Jesus blessed those who believe without seeing.'));
 }else if(k==='rightNet'){
   water();teacher(6.7);
   scene.background.setHex(0xf7c795);
   oval(6,-.21,-1.5,3.8,.38,3,0xb8925e);fire(5);
   for(let i=0;i<4;i++)box(-3.4,.1+i*.17,-.3,6.8+i*.52,.18,2.6,i%2?0x773c28:0xa66639);
   for(const d of [-1,1])box(-3.4+d*4,.65,-.25,.23,1.45,2.6,wood).rotation.z=-d*.98;
   post(-5.8,2.15,-1,.08,3.6,wood);
   for(let i=0;i<24;i++)box(-5.73+i*.085,3.12-i*.041,-1,.09,2.17-i*.081,.09,i===2?0xa94726:white);
   q.deck=true;people.forEach((a,i)=>a.x=-5+i*1.25);
   const net=group(-5,1.2,1.35);q.netAtShore=net;
   for(let j=-4;j<=4;j++){
     box(.31*j,0,0,.04,1.4,.05,white,net);box(0,j*.17,0,2.5,.04,.05,white,net);
   }
   const fish=Array.from({length:6},(_,i)=>draw('fish',i%3*.82,-1.4,-.8));
   start(point(-5,'Lift the empty net','The man called to them from the shore. Cast to the right!',()=>net.position.set(1.45,.72,1.33)),
    point(0,'Pull together','They could barely haul it in! The disciple whom Jesus loved told Peter it was the Lord.',()=>fish.forEach((m,i)=>{m.scale.setScalar(.58);m.position.set(.58+i%3*.82,.02+.46*(i%2),1.54);})));
 }else if(k==='breakfast'){
   fire(0);draw('fish',0,.1,-.85);teacher(1.6);
   const bread=draw('bread',-2,0,-1);
   start(point(-2,'Join them for bread','Jesus had bread and fish ready on the coals.',()=>bread.position.x=-.8),
     point(1,'Sit by the fire','This was the third time the risen Jesus appeared to His disciples as a group in John’s account.'));
 }else if(k==='restorePeter'){
   fire(-2);
   const m=teacher(-2);m.rotation.y=-1;
   const flock=[-4,0,5].map((x,i)=>draw(i?'sheep':'lamb',x,0,-.85));
   q.motion.push(()=>{m.position.x=people[0].x+1.35;flock.forEach((f,i)=>{if(i<q.turn)f.position.x=people[0].x-1.5-i*1.5;});});
   start(point(-4,'Listen by the lamb','Peter said he loved Jesus. Jesus told him to feed His lambs.'),
    point(0,'Walk beside Jesus','A second time Peter answered. Jesus told him to shepherd His sheep.'),
    point(5,'Hear the third question','Peter was grieved. Jesus knew his love. He told Peter to feed His sheep and follow Him, even to death.'));
 }else if(k==='pit'){
   post(-2,.19,-1,1.43,.36,0xae835b);post(-2,.38,-1,1.18,.04,0x432932);
   for(let i=0;i<3;i++){
     const pack=draw('sheep',1+2*i,0,-3);
     pack.scale.setScalar(.77);pack.rotation.y=3.14;
     const load=box(0,1.01,-3,.88,.5,.65,0x984625);
     q.motion.push(()=>load.position.x=pack.position.x=1+2*i+age*1.25);
   }
   const robe=draw('cloth',4,0,-1);
   for(let i=-2;i<=2;i++)box(i*.33,.39,0,.24,.32,1,[gold,0xc54140,0x267399,0xae3355,gold][i+2],robe);
   start(point(-2,'Look for Joseph','The pit was empty. In grief Reuben tore his clothes.'),
    point(4,'Find the robe','The brothers dipped Joseph’s robe in goat’s blood. Jacob thought a wild animal had killed his son.'));
 }else if(k==='years'){
   const bars=Array.from({length:7},(_,i)=>box(i*.55-5,1.7,.76,.1,3.4,.12,wood));
   draw('king',1,0,-1);draw('grain',6,0,-1);
   start(point(-4,'Remember the prison','Two years after the cupbearer went free, he finally remembered Joseph. Pharaoh had dreamed.',()=>bars.forEach(m=>m.visible=false)),
    point(1,'Stand before Pharaoh','Joseph gave God the credit for explaining the dreams. Pharaoh put him over Egypt.'),
    point(6,'Open the stores','Seven good years passed. Now the famine brought even Joseph’s brothers to him.'));
 }else if(k==='steward'){
   actor('governor',5,0x855794);const s=actor('simeon',3,0x976531);
   start(point(4,'Meet the steward','The steward brought Simeon out to them. Joseph saw Benjamin, his younger brother, and went away to weep.',()=>s.position.x=1));
 }else if(k==='embrace'){
   const attendants=[-1,1].map(d=>actor('attendant'+d,d*7.85,0x396176));
   const brothers=['Benjamin','Judah','Reuben'].map((name,i)=>{
     const player=people.find(a=>a.role===name);
     if(player){player.x=3+i*1.55;return player.m;}
     return actor(name,3+i*1.55,[0xad6755,0x396555,0x79496b][i]);
   });
   const joseph=people[0];
   q.sibling=people.find(a=>a.role==='Benjamin');
   start(point(-4,'Send the attendants out','Joseph wept so loudly the Egyptians heard him.',()=>{
       attendants.forEach((m,i)=>drift(m,i?14:-14,1.25));
       pitch(joseph.m,.4);
     }),
     point(-1,'Tell them who you are','Joseph: I am Joseph! Is my father still alive?',()=>{
       pitch(joseph.m,0);
       brothers.forEach(m=>pitch(m,.23));
     }),
     point(1,'Call your frightened brothers closer','Joseph: Come closer. I am your brother Joseph, the one you sold into Egypt. God sent me ahead to save lives. Five years of famine remain.',()=>{
       brothers.forEach((m,i)=>{
         pitch(m,0);
         if(!people.some(a=>a.m===m))drift(m,3.45+i*1.04,1.65);
       });
     }),
     station(3,'Meet Benjamin','Joseph and Benjamin wept in each other’s arms. Joseph kissed all his brothers. At last they talked with him.',()=>{
       q.hug=[joseph.m,brothers[0]];
       const embrace=[joseph.m,...brothers];
       embrace.forEach((m,i)=>{
         m.position.set(i===0?2.48:3.32+(i-1)*1.18,0,i===0?.61:i===1?.28:-.7);
         m.rotation.y=i?-1.35:1.35;
         if(i<2)pitch(m,.055);
         const a=people.find(a=>a.m===m);
         if(a){a.shadow.position.set(m.position.x,.04,m.position.z);a.band.position.set(m.position.x,2.3,m.position.z);}
       });
     },'reunion'));
 }else if(k==='report'){
   draw('king',4,0,-1);
   start(point(3,'Stand before Saul','David was Jesse’s son, the shepherd from Bethlehem. He had faced Goliath trusting the LORD.'));
 }
}
function encounterTick(q,dt,inputs,pressJump,pose,tap,end){
 if(kind==='councilReturn'){
   const stephen=people[0],pad=inputs[stephen.p.slot];
   const readers=people.slice(1).filter(a=>available(a.p));
   const readerTap=readers.some(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
   const speak=pressJump||pad?.act||pad?.jumpP;
   const guide=readers.find(a=>Math.abs(inputs[a.p.slot]?.mx||0)>.25);
   const dx=pointer||pad?.mx||(guide&&inputs[guide.p.slot].mx)||0;
   const tell=text=>{
     $('div').textContent='Stephen: '+text;
     if(Speech.on())Speech.say(text,'Stephen');
   };
   for(const a of readers){
     const v=inputs[a.p.slot]?.mx||0;
     a.x=Math.max(-5,Math.min(5,a.x+v*dt*5));
     pose(a,a.x,0,a.x>0?-.8:.8,Math.abs(v));
   }
   if(q.turn<2){
     stephen.x=Math.max(-8,Math.min(8,stephen.x+dx*dt*5.7));
     pose(stephen,stephen.x,0,dx<0?-1.15:1.15,Math.abs(dx));
   }
   const near=Math.abs(stephen.x-goal)<1;
   if(!q.turn){
     setHint(near?tap+' · Stephen, speak':(stephen.x<goal?'→':'←')+' Face the council');
     if(near&&(speak||readerTap)){
       q.turn=1;goal=q.to;focus.position.x=goal;focus.visible=!!q.from;
       tell(q.from<0?'The God of glory appeared to Abraham in Mesopotamia.':q.from>0?'His brothers sold Joseph into Egypt, but God was with him.':'Our people rejected Moses. God sent him back to set them free.');
     }
   }else if(q.turn===1){
     const traveled=q.from?(stephen.x-q.from)/(q.to-q.from):0;
     // Readers can operate the rollers without crossing the speaker's path.
     q.meter=Math.min(1,Math.max(q.meter,traveled)+(readerTap?.25:0)+(speak?.2:0));
     q.showPage();
     setHint((q.from?(q.from<0?'→':'←')+' Walk the story':'Lift the fire picture')+' · '+(readers.length?'Readers or Stephen':'Stephen')+' tap '+tap+' · '+Math.round(q.meter*100)+'%');
     if(q.meter===1){
       q.turn=2;q.spoke=age;focus.visible=false;
       tell(q.from<0?'God promised this land to Abraham’s children before he even had a child.':q.from>0?'When famine came, our ancestors went to Egypt for grain. Joseph made himself known to his brothers.':'You resist the Holy Spirit. You betrayed and murdered the Righteous One.');
       for(const elder of q.elders)elder.rotation.y*=.55;
     }
   }else{
     setHint(tap+' · '+(q.from?'Continue the story':'Look up with Stephen'));
     if(age-q.spoke>1.75&&(speak||readerTap))end();
   }
   return;
 }
 if(kind==='duraAnswer'){
   const pad=a=>a&&available(a.p)?inputs[a.p.slot]:null;
   const tapBy=a=>pad(a)?.act||pad(a)?.jumpP;
   const speak=(turn,text)=>{
     q.turn=turn;q.at=age;$('div').textContent=text;
     if(Speech.on())Speech.say(text,'Narrator');
   };
   const elapsed=age-(q.at||0),witness=people[3];
   const active=people.slice(0,3).filter(a=>available(a.p));
   const together=pressJump||active.some(tapBy)||(elapsed>2.7&&tapBy(witness));
   const right=pointer>0||active.some(a=>pad(a)?.mx>.22);
   if(!q.turn){
     setHint('→ Walk together to face Nebuchadnezzar');
     if(right||together)q.closeIn=true;
     if(q.closeIn){
       const advance=Math.min(-1.7-q.ranks[0],dt*(right?5.5:3.4));
       q.ranks=q.ranks.map(x=>x+advance);
       if(q.ranks[0]>=-1.71){
         focus.visible=false;
         speak(1,'The king threatened to throw them into the furnace at once. What god could rescue them from his hand?');
       }
     }
   }else if(q.turn<=3){
     const i=q.turn-1,a=people[i],theirTurn=a&&available(a.p)&&active.length>1&&elapsed<2.7;
     const cue=theirTurn?'P'+(a.p.slot+1)+' · '+actionName(a.p.device):tap;
     setHint(cue+' · '+friends[i]+' steps forward'+(!theirTurn&&active.length>1?' · Anyone can help':''));
     if(elapsed>1.3&&(pressJump||tapBy(a)||!theirTurn&&together)){
       q.stood[i]=true;
       speak(q.turn+1,q.replies[i]);
     }
   }else if(q.turn===4){
     const observe=witness&&available(witness.p)&&elapsed<3;
     setHint((observe?'P'+(witness.p.slot+1)+' Witness · '+actionName(witness.p.device):tap)+' · Hear the king’s order');
     if(elapsed>1.65&&(pressJump||tapBy(witness)||!observe&&together)){
       speak(5,'The king ordered the furnace heated seven times hotter. The three friends were tied up and thrown in. The flames killed the soldiers who threw them in.');
     }
   }else{
     setHint('Daniel 3:19–23 · '+tap+' to continue');
     if(elapsed>2.1&&(together||tapBy(witness)))end();
   }
   q.trio.forEach((m,i)=>{
     const a=people[i],target=-.45-i*1.35;
     const walking=q.turn===0?q.closeIn:q.stood[i]&&q.ranks[i]<target;
     if(q.stood[i])q.ranks[i]=Math.min(target,q.ranks[i]+dt*4);
     if(a){a.x=q.ranks[i];pose(a,a.x,0,1.2,walking?1:0);}
     else{m.position.set(q.ranks[i],0,.1);m.rotation.y=1.2;}
     const ropes=q.bindings[i];
     ropes.visible=q.turn===5;
     ropes.position.copy(m.position);
     api.posePerson(m,{dt,talking:q.turn===i+2&&elapsed<1.65,headPitch:-.17,expression:'listen',stride:walking?1:0});
   });
   if(witness){witness.x=5.52;pose(witness,witness.x,0,q.turn===5?1.29:-1.29);}
   else q.witness.rotation.y=q.turn===5?1.29:-1.29;
   api.posePerson(q.royal,{dt,talking:q.turn===1||q.turn===5,headPitch:.14,
     grip:q.turn===5?[[-.39,.72,.24],[.4,1.25,.35]]:undefined});
   q.heat.forEach((flame,i)=>{
     const high=q.turn===5?1.12:.42;
     flame.scale.y=high*(S.gentleMotion?.91:.82+.18*Math.sin(age*5+i));
     flame.rotation.z=S.gentleMotion?0:.05*Math.sin(age*3+i);
   });
   return;
 }
 if(kind==='jerichoWelcome'){
   const host=people[0],pad=inputs[host.p.slot],press=pressJump||pad?.act||pad?.jumpP;
   const time=age-(q.at||0),signal=people.slice(1).find(a=>available(a.p)&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP));
   const tell=(turn,x,line)=>{
     q.turn=turn;goal=x;focus.position.x=x;q.at=age;
     $('div').textContent=line;if(Speech.on())Speech.say(line,'Narrator');
   };
   const dx=pointer||pad?.mx||0;
   if(Math.abs(dx)>.15)q.lastMove=age;
   // A sibling may call an idle host, but cannot take the part mid-scene.
   if(signal&&age-(q.lastMove||0)>2.4)q.guide=true;
   if(dx||Math.abs(host.x-goal)<.3)q.guide=false;
   const walk=q.guide?Math.sign(goal-host.x):dx;
   host.x=Math.max(-5,Math.min(q.turn?7:-.7,host.x+walk*dt*6.5));
   const close=Math.abs(host.x-goal)<1.1;
   const key=actionName(host.p.device);
   const hint=close?key:host.x<goal?'→':'←';
   const help=people.slice(1).find(a=>available(a.p));
   if(!q.turn){
     setHint('Zacchaeus · '+hint+' Open the door'+(help?' · Neighbors hold ← to make room':''));
     if(close&&time>.45&&(press||signal&&time>2.4)){
       tell(1,4.15,'Zacchaeus received Jesus with joy. The crowd saw Him go in.');
       api.sfx('door');
     }
   }else if(q.turn===1){
     const u=S.gentleMotion?1:Math.min(1,time/.47);
     q.entry.rotation.y=-1.52*u;
     q.guestX=Math.min(2.75,q.guestX+dt*(q.space.some(v=>v>.8)?5.2:3.5));
     setHint('Zacchaeus · '+hint+' Welcome Jesus inside');
     if(close&&q.guestX>=2.75&&(press||signal&&time>2.4)){
       focus.visible=false;
       tell(2,4.15,'The people grumbled. Jesus had gone to be the guest of a sinner.');
     }
   }else{
     const listen=help&&time<2.55;
     setHint(listen?'Neighbors · '+actionName(help.p.device)+' Hear what Zacchaeus says':tap+' · Stand up to speak');
     if(time>1.1&&(signal||pressJump||!listen&&press))end();
   }
   pose(host,host.x,0,q.turn===2||!walk&&close?-1.32:walk<0?-1.32:1.32,Math.abs(walk));
   q.guest.position.set(q.guestX,0,.1);
   q.guest.rotation.y=host.x>=q.guestX?1.32:-1.32;
   api.posePerson(q.guest,{dt,stride:q.turn===1&&q.guestX<2.75?1:0,expression:'calm',headPitch:.12});
   api.posePerson(host.m,{dt,cheer:q.turn===1&&time<1,expression:'wonder',headPitch:-.12});
   q.crowd.forEach((m,i)=>{
     const a=people[i+1],input=a&&available(a.p)&&inputs[a.p.slot];
     const moving=input&&(input.mx<-.2||input.act||input.jumpP);
     const before=q.space[i];
     if(moving||q.turn)q.space[i]=Math.min(1,before+dt*(moving?3.3:.9));
     const x=-5.2-i*1.08-q.space[i]*1.3;
     if(a){a.x=x;pose(a,x,0,1.14,q.space[i]!==before?1:0);}
     else{m.position.x=x;m.rotation.y=1.14;}
     api.posePerson(m,{dt,talking:q.turn===2,expression:q.turn===2?'worry':'listen'});
   });
   return;
 }
 if(kind==='fieldWelcome'||kind==='handfuls'){
   const lead=people[0],partner=people[1],welcome=kind==='fieldWelcome';
   const act=a=>a&&available(a.p)&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
   const move=a=>a&&available(a.p)?inputs[a.p.slot]?.mx||0:0;
   const approach=(x,y,speed)=>x+Math.sign(y-x)*Math.min(Math.abs(y-x),dt*speed);
   const tell=(turn,x,text,who)=>{
     q.turn=turn;goal=x;focus.position.x=x;q.at=age;
     $('div').textContent=text;if(Speech.on())Speech.say(text,who);
   };
   const t=age-(q.at||0);
   const assistance=t>2.8&&partner&&available(partner.p);
   const dx=pointer||move(lead)||(assistance?move(partner):0);
   const press=act(lead)||pressJump||(assistance&&act(partner));
   const place=(slot,m,x,z,dir,stride=0)=>{
     m.position.z=z;
     const a=people[slot];
     if(a){a.x=x;pose(a,x,0,dir,stride);}
     else{m.position.x=x;m.rotation.y=dir;api.posePerson(m,{dt,stride});}
   };
   // Pause at the next sheaf if the family keeps running during its fall.
   const limit=welcome?7:goal+.52;
   lead.x=Math.max(-8,Math.min(limit,lead.x+dx*dt*6.6));
   const near=Math.abs(lead.x-goal)<1.2;
   const key=actionName(lead.p.device);
   const cue=near?(assistance?tap:key):lead.x<goal?'→':'←';
   pose(lead,lead.x,0,dx<0?-1.22:1.22,Math.abs(dx));
   if(welcome){
     const dest=[-.75,-.75,2.7,5.9,5.9][q.turn];
     const was=q.partnerX;
     q.partnerX=approach(was,dest,move(partner)>.2?7:3.4);
     place(1,q.partner,q.partnerX,-.2,dest-was>.05?1.2:-1.2,Math.abs(was-dest)>.08?1:0);
     q.reapers.forEach((m,i)=>place(i+2,m,i?7.6:-5,-1.5,i?-1:1));
     const reply=partner&&available(partner.p);
     if(q.turn===0){
       setHint('Boaz · '+cue+' Speak to Ruth');
       if(near&&press)tell(1,-2,'Boaz · Stay with my young women. I told the men not to touch you. Drink from the water jars when you are thirsty.','Boaz');
     }else if(q.turn===1){
       const ready=!reply||t>2.6;
       setHint((ready?tap:'P'+(partner.p.slot+1)+' · '+actionName(partner.p.device))+' · Answer as Ruth');
       if(t>1.1&&(act(partner)||pressJump||ready&&press)){
         tell(2,1.45,'Ruth asked why he noticed a foreigner. Boaz had heard how she cared for Naomi and sought refuge under the LORD’s wings.','Ruth');
       }
     }else if(q.turn===2){
       setHint('Boaz · '+cue+' Show Ruth the water jars');
       if(near&&t>.95&&press)tell(3,4.6,'At mealtime Boaz invited Ruth to eat bread with the reapers. He passed her roasted grain.','Boaz');
     }else if(q.turn===3){
       setHint('Boaz · '+cue+' Pass the roasted grain');
       if(near&&t>.9&&press){
         focus.visible=false;
         tell(4,4.6,'Ruth ate until she was full. She saved the rest to take home to Naomi.','Ruth');
       }
     }else{
       const u=S.gentleMotion?1:Math.min(1,t/.65);
       q.food.position.set(5.5+.7*u,.97-.29*u+Math.sin(u*Math.PI)*.35,.18);
       setHint(tap+' · Return to the harvest');
       if(t>1.15&&(press||act(partner)))end();
     }
   }else{
     place(1,q.partner,-6.6,-1,1.12);
     const index=Math.min(2,q.reaped),who=index%2;
     const worker=people[2+who],early=act(worker)||move(worker)>.3;
     q.reapers.forEach((m,i)=>{
       const row=i===0?(q.reaped<1?-3:5.6):q.reaped<2?1:2;
       const x=approach(m.position.x,row,6);
       place(i+2,m,x,-.7,-1,Math.abs(row-x)>.15?1:0);
     });
     q.basket.position.set(lead.x+.58,.56,1);
     if(q.reaped===3){
       setHint(tap+' · Take the barley home');
       if(t>1.1&&(press||act(partner)))end();
       return;
     }
     // A child can shake grain loose for Ruth. It waits safely if she passes it.
     if(early||t>.55||q.drop[index]>0)q.drop[index]=Math.min(1,q.drop[index]+dt*(S.gentleMotion?12:2.65));
     const u=q.drop[index],head=q.bundle[index];
     q.reapers[who].userData.storyActor.body.rotation.x=.56*Math.sin(Math.PI*u);
     head.position.set(goal+.84*(1-u),.2+.62*(1-u),.16);
     head.rotation.z=u*1.27;
     setHint(u===0&&worker?'P'+(worker.p.slot+1)+' · '+actionName(worker.p.device)+' Leave a handful':'Ruth · '+(near?'Gather here':cue+' Follow the reapers')+' · '+q.reaped+'/3');
     if(near&&u===1){
       q.basket.add(head);head.scale.setScalar(.29);head.position.set((index-1)*.09,.1,0);head.rotation.z=(1-index)*.34;
       q.reaped++;q.turn=q.reaped;q.at=age;api.bell?.(index);
       if(q.reaped<3){goal+=4;focus.position.x=goal;}
       else{
         focus.visible=false;
         tell(3,4,'Ruth worked until evening. She beat out about an ephah of barley and took it to Naomi.','Ruth');
       }
     }
   }
   return;
 }
 if(kind==='handsAtSunset'){
   const m=people[0],go=a=>a&&available(a.p)&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
   const both=pressJump||go(m),d=pointer||inputs[m.p.slot]?.mx||0;
   const say=(turn,line)=>{q.turn=turn;q.when=age;$('div').textContent=line;if(Speech.on())Speech.say(line);};
   const commander=people[3],march=commander&&available(commander.p)&&(inputs[commander.p.slot]?.mx>.25||go(commander));
   if(!q.turn){
     m.x=Math.max(-8,Math.min(2,m.x+d*6.8*dt));
     setHint('Moses · → Reach the ridge with the staff');
     if(m.x>1.1){m.x=2;say(1,'When Moses held up his hand Israel prevailed. When he lowered it Amalek prevailed. His hands grew heavy.');}
   }else if(q.turn===1){
     const help=people.slice(1,3).some(a=>go(a)||inputs[a.p.slot]?.mx>.4);
     q.stone.position.x=Math.min(2,q.stone.position.x+dt*(help?4.4:1.9)+(both?.25:0));
     setHint('Aaron and Hur · → Push the stone or tap '+tap);
     if(q.stone.position.x>=2){
       focus.visible=false;say(2,'Moses sat on the stone. Aaron and Hur held up his hands, one on each side, until the sun went down.');
     }
   }else if(q.turn===2){
     const cues=[];
     for(let j=0;j<2;j++){
       const player=people[j+1],active=player&&available(player.p);
       const hold=active&&Math.abs(inputs[player.p.slot]?.mx||0)>.4;
       q.steady[j]=both||go(player)||hold?2.65:Math.max(0,q.steady[j]-dt);
       q.lifts[j]+=((q.steady[j]>.05?1:0)-q.lifts[j])*Math.min(1,dt*5);
       if(active)cues.push('P'+(player.p.slot+1)+(j?' Hur ←':' Aaron →')+(q.steady[j]?' ✓':''));
     }
     // In a pair, Hur follows Aaron's lead.
     if(!people[2]&&q.steady[0]>0)q.steady[1]=q.steady[0];
     if(q.steady.every(Boolean))q.meter=Math.min(1,q.meter+dt*(march?.255:.205));
     q.light.position.set(-4+q.meter*9,5.3-q.meter*5.6,-6);
     scene.background.setRGB(.37+q.meter*.58,.69-q.meter*.43,.9-q.meter*.73);
     sun.intensity=1.05-.53*q.meter;
     const key=actionName(m.p.device);
     setHint(['Moses '+key+' lifts both',...cues,commander?'Joshua →':'',Math.round(q.meter*100)+'%'].filter(Boolean).join(' · '));
     if(q.meter>=1){
       q.altar.visible=true;
       say(3,'Joshua defeated Amalek. Moses built an altar and called it The LORD Is My Banner.');
     }
   }else{setHint('Exodus 17:15 · The LORD Is My Banner');if(age-q.when>2.6)end();}
   pose(m,m.x,q.turn>=2?.23:0,0,!q.turn?Math.abs(d):0);
   const rig=m.m.userData.storyActor;
   for(let j=0;j<2;j++){
     const side=j?1:-1,helper=people[j+1],actor=q.friends[j];
     const target=q.turn===1?q.stone.position.x:m.x,x=target+side*(q.turn>=2?1.12:1.37);
     actor.position.z=m.m.position.z-.26;
     if(helper){helper.x=x;pose(helper,x,0,-side*1.45,q.turn>=2?0:.6);}
     else{actor.position.x=x;actor.rotation.y=-side*1.45;api.posePerson(actor,{dt,stride:q.turn>=2?0:.6});}
     const lift=q.turn>=2?q.lifts[j]:q.turn===1?.52+.35*Math.cos((age-q.when)*2):0;
     rig.arms[j].rotation.set(0,0,side*(q.turn>=2?1.06+lift*1.07:.53+lift*1.87));
     const palm=rig.hands[j];
     if(j===1){palm.getWorldPosition(q.staff.position);q.staff.rotation.z=-.12;}
     const cue=q.cues[j];
     cue.visible=q.turn===2;
     cue.material=paints.get(q.steady[j]?0x386999:gold);
     cue.scale.y=q.steady[j]?.12:.04;
     if(q.turn>=2){
       // Aim the inside palm just below Moses' wrist in the helper's own coordinates.
       const support=actor.userData.storyActor,arm=support.arms[j];
       palm.getWorldPosition(q.contact);q.contact.y-=.085;
       support.body.updateWorldMatrix(true,false);
       support.body.worldToLocal(q.contact).sub(arm.position);
       arm.scale.y=Math.min(1.52,q.contact.length()/.4);
       arm.quaternion.setFromUnitVectors(q.down,q.contact.normalize());
     }
   }
   const raised=(q.lifts[0]+q.lifts[1])/2;
   const tide=q.turn===1?Math.cos((age-q.when)*2)*.45:q.turn>=2?raised*.9+q.meter*.53-.42:0;
   q.front+=(tide-q.front)*Math.min(1,dt*3);
   q.joshuaX+=(-5.3+q.front+(march?.7:0)-q.joshuaX)*Math.min(1,dt*4);
   if(commander){commander.x=q.joshuaX;pose(commander,q.joshuaX,0,1.24,march?1:.35);}
   else{q.joshua.position.x=q.joshuaX;q.joshua.rotation.y=1.24;}
   api.posePerson(q.joshua,{dt,stride:march?1:.35,grip:[[-.31,.67,.25],[.31,march?1.22:.95,.34]]});
   return;
 }
 if(kind==='warningArrows'){
   const david=people[0],friend=people[1],boy=people[2],helper=people[3];
   const act=a=>a&&available(a.p)&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
   const dx=a=>a&&available(a.p)?inputs[a.p.slot]?.mx||0:0;
   const stepTo=(x,y,v)=>x+Math.sign(y-x)*Math.min(Math.abs(x-y),dt*v);
   const advance=(turn,x,msg,who)=>{
     q.turn=turn;q.changed=age;goal=x;focus.position.x=x;
     $('div').textContent=msg;if(Speech.on())Speech.say(msg,who);
   };
   const t=age-(q.changed||0),leadMove=pointer||dx(david),press=pressJump||act(david);
   if(q.turn===0||q.turn===4)david.x=Math.max(-8,Math.min(6,david.x+leadMove*dt*6.6));
   if(q.turn===0){
     if(Math.abs(david.x-5)>1.15)setHint('David · → Hide behind the tall stone');
     else{
       setHint(tap+' · Crouch out of sight');
       if(press){
         david.x=5;focus.visible=false;
         advance(1,5,'Jonathan sent the boy running. Watch where the arrow will land.','Jonathan');
       }
     }
   }else if(q.turn===1){
     q.ladX=stepTo(q.ladX,.38,dx(boy)>.2?5:2);
     q.range.visible=q.marker.visible=true;
     const aim=1.45+1.51*Math.sin(t*(S.gentleMotion?1.5:3.5));
     q.marker.position.x=aim;
     const ready=t>.56&&aim>1.29;
     if(act(helper))q.steady=age+1.5;
     const steady=age<q.steady||t>6;
     if(steady)q.marker.position.x=2.65;
     const cue=friend&&available(friend.p)?'P'+(friend.p.slot+1)+' · '+actionName(friend.p.device):tap;
     setHint('Jonathan · '+(ready||steady?cue+' now • Beyond the boy!':'Wait for the gold marker to enter green'));
     if(t>.56&&(ready||steady)&&(press||act(friend))){
       q.land=Math.max(1.68,q.marker.position.x);q.marker.visible=q.range.visible=false;
       advance(2,5,'Jonathan called to the boy that the arrow was beyond him. David knew that meant danger.','Jonathan');
     }
   }else if(q.turn===2){
     const u=Math.min(1,t/.87);
     q.arrow.position.set(-4.44+u*(q.land+4.44),1.12*(1-u)+Math.sin(u*Math.PI)*2.22+.11,0);
     q.arrow.rotation.z=.7-u*1.52;
     if(u===1){
       q.ladX=stepTo(q.ladX,q.land,dx(boy)>.2?6:2.45);
       setHint('Boy · Run right to retrieve the arrow');
       if(Math.abs(q.ladX-q.land)<.1){
         q.arrow.visible=false;
         advance(3,5,'The boy knew nothing about the signal. Jonathan sent him back to town with the weapons.','Jonathan');
       }
     }else setHint('Watch the arrow!');
   }else if(q.turn===3){
     q.ladX=stepTo(q.ladX,-11,dx(boy)<-.2?8.4:5.2);
     q.bow.position.x=q.ladX;q.bow.scale.setScalar(.67);
     setHint('Boy · ← Take the weapons back to town');
     if(q.ladX< -9.6){
       q.lad.visible=q.bow.visible=false;focus.visible=true;
       advance(4,-2,'When the boy had gone, David came out from beside the stone.','David');
       castLabel();
     }
   }else if(q.turn===4){
     q.friendX=stepTo(q.friendX,-3.1,dx(friend)>.2?5:2.1);
     const near=Math.abs(david.x+2)<1.3;
     setHint(near?tap+' · Bow to Jonathan':'David · '+(david.x>-2?'←':'→')+' Meet Jonathan');
     if(near&&(press||act(friend))){
       david.x=-2;focus.visible=false;
       advance(5,-2,'David bowed three times. The friends kissed one another and wept. David wept the most.','David');
     }
   }else if(q.turn===5){
     const partner=friend&&available(friend.p);
     const cue=partner&&t<2.8?'P'+(friend.p.slot+1)+' Jonathan · '+actionName(friend.p.device):tap;
     setHint(t<1.65?'David · Three bows':cue+' · Send David away in peace');
     // Let Jonathan answer first, then either traveler can finish the scene.
     if(t>=2.2&&(act(friend)||pressJump||press&&(!partner||t>=2.8))){
       advance(6,-2,'Jonathan sent David away in peace. Their promise before the LORD included their families.','Jonathan');
     }
   }else{
     setHint('Jonathan returned to town. David went away.');
     if(t>.8){
       david.x=stepTo(david.x,3.3,2.4);
       q.friendX=stepTo(q.friendX,-8,2.4);
     }
     if(t>3.1)end();
   }
   const leaving=q.turn===6&&age-q.changed>.8;
   if(q.turn>=4){
     q.friend.position.z=.16;
     if(q.turn===5)q.friendX=stepTo(q.friendX,-2.86,2);
   }
   pose(david,david.x,q.turn>0&&q.turn<4?-.52:0,leaving?1.35:q.turn>=4?-1.35:1,leaving?1:q.turn===0||q.turn===4?Math.abs(leadMove):0);
   if(friend){friend.x=q.friendX;pose(friend,friend.x,0,leaving?-1.35:1.35,leaving?1:0);}
   else{
     q.friend.position.set(q.friendX,0,0);
     q.friend.rotation.y=leaving?-1.35:1.35;
     api.posePerson(q.friend,{dt,stride:leaving?1:0});
   }
   if(q.turn===5){
     const elapsed=age-q.changed;
     const bow=elapsed<1.5?Math.sin(elapsed*Math.PI*2)**2:0;
     david.m.userData.storyActor.body.rotation.x=bow*(S.gentleMotion?.18:1.23);
     if(elapsed>=1.5){
       for(const [i,m] of [david.m,q.friend].entries()){
         const y=i?.82:1.04;
         api.posePerson(m,{dt,grip:[[-.35,y,.62],[.35,y,.62]],expression:'worry',headPitch:.14});
       }
     }
   }else if(q.turn===6)david.m.userData.storyActor.body.rotation.x=0;
   if(boy){boy.x=q.ladX;pose(boy,boy.x,0,q.turn<3?1:-1,q.turn>0&&q.turn<4?1:0);boy.shadow.visible=boy.band.visible=q.turn<4;}
   else{q.lad.position.x=q.ladX;api.posePerson(q.lad,{dt,stride:q.turn>0&&q.turn<4?1:0});}
   if(helper){
     helper.m.visible=helper.band.visible=helper.shadow.visible=q.turn<4;
     if(q.turn<4){
       helper.x=q.turn===3?stepTo(helper.x,-11,7):Math.max(-8,Math.min(-6,helper.x+dx(helper)*dt*6));
       pose(helper,helper.x,0,q.turn===3?-1:1,q.turn===3?1:Math.abs(dx(helper)));
     }
   }
   return;
 }
 const replyScene=kind==='betrayal'||kind==='askPeter'||kind==='whereLamb'||kind==='warnPaul';
 if(q.wait){
   q.wait+=dt;
   people.forEach(a=>{
     if(q.hug?.includes(a.m))return;
     const speaking=a===q.speaker&&!q.hug;
     api.posePerson(a.m,{dt,talking:speaking&&q.wait<1.85,headPitch:speaking?-.08:.09,
       expression:line.place==='night'||line.place==='cave'?'worry':speaking?'calm':'listen'});
   });
   if(q.prophet)api.posePerson(q.prophet,{dt,talking:q.turn!==2&&q.wait<2,expression:'listen'});
   if(q.elderBrother)api.posePerson(q.elderBrother,{dt,talking:q.turn===1&&q.wait<2,expression:'worry'});
   if(q.master)api.posePerson(q.master,{dt,talking:q.speakingMaster&&q.wait<2,expression:'listen'});
   if(q.king)api.posePerson(q.king,{dt,talking:q.turn===2&&q.wait<1.2,expression:'worry'});
   if(q.hug)q.hug.forEach((m,i)=>{
     const y=i?.76:.95;
     api.posePerson(m,{dt,grip:[[-.37,y,.54],[.37,y,.54]],expression:'calm',headPitch:.12});
   });
   // Keep the result in view while the children head for the next marker.
   // Only ordinary, separated, tap-to-act stations can resume this way.
   if(q.walkOn&&q.wait>=(q.master?1.25:kind==='weep'?1.6:.28)&&(pointer||people.some(a=>Math.abs(inputs[a.p.slot]?.mx||0)>.25))){
     q.wait=0;focus.visible=true;q.ready.visible=false;
     return;
   }
   // A reply at the same spot takes a single new press. Repeating Action
   // must not swallow both sides of the conversation on the same frame.
   if(q.master||q.elderBrother||kind==='maryReports'||kind==='holyGround'||kind==='slowSpeech'){
     // The listeners can receive the news themselves. Mary can always finish
     // the exchange alone, including when a controller has gone quiet.
     if(kind==='sisters'&&q.turn===q.actions.length&&script.steps[index+1]?.kind==='path'){
       const mary=people.find(a=>a.role==='Mary'&&available(a.p));
       if(mary&&leadSlot==null){
         const pad=inputs[mary.p.slot];
         setHint('P'+(mary.p.slot+1)+' · '+actionName(mary.p.device)+' to run as Mary'+(q.wait>=2.5?' · Anyone can continue':''));
         if(q.wait<1)return;
         const host=inputs[people[0].p.slot];
         if((pad?.act||pad?.jumpP)&&!host?.act&&!host?.jumpP&&!pressJump){
           leadSlot=maryRun=mary.p.slot;
           end();return;
         }
         if(q.wait<2.5&&!pressJump)return;
       }
     }
     if(kind==='maryReports'&&q.turn===1&&people.length>1&&q.wait<2.5){
       setHint('Disciples · '+tap+' to hear Mary’s message');
       if(!pressJump&&!people.slice(1).some(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP))return;
     }else if(kind==='maryReports'&&q.turn===1)setHint(tap+' · Pass on Jesus’ message');
     if(q.wait<(kind==='gabriel'?1.65:1)||!(pressJump||inputs.some(i=>i?.act||i?.jumpP)))return;
     const next=q.actions[q.turn];
     if(!next){end();return;}
     q.wait=0;focus.visible=true;q.ready.visible=false;
     if(next[0]!==q.actions[q.turn-1][0])return;
   }else{
     if(kind==='westbound'&&q.turn===2){
       const crew=people.slice(1).filter(a=>available(a.p));
       const helper=crew.find(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
       const invite=crew.length&&q.wait<2.5;
       const who=invite?crew[0]:people[0];
       setHint((invite?'Crew · ':'Jonah · ')+actionName(who.p.device)+' to lower the plank');
       if(q.wait<.9||invite&&!helper&&!pressJump)return;
       if(!helper&&!pressJump&&!inputs[people[0].p.slot]?.act&&!inputs[people[0].p.slot]?.jumpP)return;
       q.loweredAt=age;q.wait=0;focus.visible=true;q.ready.visible=false;
       api.bell?.(2);
       return;
     }
     if((kind==='twoDenarii'||kind==='buyGrain')&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const other=people[1].p,pad=inputs[other.slot];
       setHint(kind==='buyGrain'?'Buyer · '+actionName(other.device)+' to ask for grain':'Innkeeper · '+actionName(other.device)+' to receive the coins');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if(kind==='runAlongside'&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const other=people[1].p,pad=inputs[other.slot];
       setHint('Official · '+actionName(other.device)+' to reply');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if((kind==='lowerPitcher'||kind==='whoseDaughter'||kind==='willGo')&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const other=people[1].p,pad=inputs[other.slot];
       setHint((kind==='willGo'?'Laban':'Servant')+' · '+actionName(other.device)+' to hear her answer');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if(kind==='straight'&&q.turn===4&&people[1]&&available(people[1].p)){
       const saul=people[1].p,pad=inputs[saul.slot];
       setHint('Saul · '+actionName(saul.device)+' to speak next'+(q.wait>=2.5?' · Anyone can continue':''));
       if(q.wait<1)return;
       const first=inputs[people[0].p.slot];
       if((pad?.act||pad?.jumpP)&&!first?.act&&!first?.jumpP&&!pressJump)leadSlot=saul.slot;
       if(q.wait<2.5&&!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if(kind==='voiceAtGate'&&(q.turn===1||q.turn===5)&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const peter=people[1].p,pad=inputs[peter.slot];
       setHint('P'+(peter.slot+1)+' Peter · '+actionName(peter.device)+' to knock again');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
       if(q.wait>=.65)q.knock();
     }
     if(kind==='voiceAtGate'&&((q.turn===3&&q.wait>=1.9)||((q.turn===1||q.turn===5)&&q.wait>=2.5)))setHint(tap+' · Anyone can continue');
     if(kind==='voiceAtGate'&&q.turn===6&&!S.gentleMotion&&q.wait<1.1)return;
     if(kind==='voiceAtGate'&&q.turn===3&&q.wait>=.65){
       const listeners=people.slice(2).filter(a=>available(a.p));
       const reply=listeners.find(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
       if(reply){
         q.responder=reply;
       }else if(listeners.length&&q.wait<1.9&&!pressJump){
         setHint(listeners.map(a=>'P'+(a.p.slot+1)+' '+actionName(a.p.device)).join(' or ')+' · Answer Rhoda');
         return;
       }
     }
     if(['eagleWings','standFar','broken'].includes(kind)&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const partner=people[1].p,pad=inputs[partner.slot];
       setHint(people[1].role+' · '+actionName(partner.device)+(kind==='eagleWings'?' to answer':' to call Moses'));
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if(kind==='homecoming'&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const mother=people[1].p,pad=inputs[mother.slot];
       setHint('Mother · '+actionName(mother.device)+' to answer Elijah');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if(kind==='callElisha'&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const farmer=people[1].p,answer=inputs[farmer.slot];
       setHint('Elisha · '+actionName(farmer.device)+' to follow');
       if(!pressJump&&!answer?.act&&!answer?.jumpP)return;
     }
     if(kind==='provision'&&q.turn===q.actions.length&&people[1]&&available(people[1].p)){
       const elijah=people[1].p,answer=inputs[elijah.slot],host=inputs[people[0].p.slot];
       setHint('Elijah · '+actionName(elijah.device)+' to take the next part'+(q.wait>=2.5?' · Anyone can continue':''));
       if(q.wait<1)return;
       if((answer?.act||answer?.jumpP)&&!host?.act&&!host?.jumpP&&!pressJump){
         leadSlot=prophetSlot=elijah.slot;motherSlot=people[0].p.slot;end();return;
       }
       if(q.wait<2.5&&!pressJump)return;
     }
     if(kind==='lastHandful'&&q.turn===2&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const prophet=people[1].p,pad=inputs[prophet.slot];
       setHint('Elijah · '+actionName(prophet.device)+' to answer');
       if(!pressJump&&!pad?.act&&!pad?.jumpP)return;
     }
     if((kind==='passoverQuestion'||replyScene)&&q.turn===1&&people[1]&&available(people[1].p)&&q.wait<2.5){
       const partner=people[1].p,answer=inputs[partner.slot];
       setHint(people[1].role+' · '+actionName(partner.device)+(kind==='warnPaul'?' to turn back':kind==='betrayal'?' to ask':' to answer'));
       if(!pressJump&&!answer?.act&&!answer?.jumpP)return;
     }
     if(kind==='intercept'&&q.turn===q.actions.length&&people[1]&&available(people[1].p)){
       const david=people[1].p,pad=inputs[david.slot],first=inputs[people[0].p.slot];
       setHint('David · '+actionName(david.device)+' to answer'+(q.wait>=2.5?' · Anyone can continue':''));
       if(q.wait<1)return;
       if((pad?.act||pad?.jumpP)&&!first?.act&&!first?.jumpP&&!pressJump){
         leadSlot=david.slot;returningAbigail=people[0].p.slot;end();return;
       }
       if(q.wait<2.5&&!pressJump)return;
     }
     if(q.wait<(kind==='midnightSong'&&q.turn===3?2.65:quietKinds.has(kind)?1.6:kind==='fallFruit'&&!S.gentleMotion?2:kind==='betrayal'&&q.turn===3?2:.65)||!(pressJump||inputs.some(i=>i?.act||i?.jumpP)))return;
     if(q.turn===q.actions.length){end();return;}
     q.wait=0;focus.visible=true;q.ready.visible=false;if(kind!=='westbound'&&!q.responder&&!replyScene&&kind!=='passoverQuestion'&&kind!=='homecoming'&&kind!=='eagleWings'&&!(kind==='straight'&&q.turn===4))return;
   }
 }
 const [x,label,result,act,mode]=q.actions[q.turn];
 // A sibling who clears the second hurdle can open the way for the others.
 if(kind==='prayerRoad'&&!q.turn&&q.hurdles?.length&&people.slice(1).some(a=>available(a.p)&&a.x>3.6)){
   q.clearRoad();
   $('div').textContent='In our game your teammate cleared the road. Paul, go to the arch!';
 }
 if(kind==='coinTest'&&q.turn===1&&!q.foundLunch){
   const andrew=people[1];
   if(andrew&&available(andrew.p)&&andrew.x>=6){
     q.foundLunch=true;
     // Andrew can spot the boy while Philip counts, saving the walk back.
     q.actions[2][0]=4.4;q.actions[2][1]='Hear Andrew point out the boy';
     api.bell?.(2);
   }
 }
 if(kind==='uproar'&&q.turn===1){
   // The crowd ebbs between shouts. A sibling can steady the passage from either side.
   const anchor=people.some(a=>a.x>=3||a.x<=-3&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP));
   if(anchor)q.anchor=age+.85;
   q.surge=!S.gentleMotion&&!(q.anchor>age)&&Math.sin(age*3)>.1;
   q.speed=()=>q.surge?2.4:6;
   for(const [name,m] of cast)if(name.startsWith('choiruproar'))m.position.z=q.surge?-.7:-2.1;
 }
 if(mode==='relay')q.ready.visible=false;
 if(kind==='westbound')focus.position.y=q.turn===2?.64:.13;
 if(q.deck)focus.position.y=.77;
 let winner=null;
 const dialogue=kind==='westbound'||kind==='prayerRoad'||kind==='angryOwners'||kind==='payBack'&&q.turn===2||kind==='substitute'||kind==='embrace'&&mode!=='reunion'||kind==='wash'||replyScene||kind==='tentDoor'||kind==='islandFire'||kind==='breadAtSea'||kind==='buyGrain'||kind==='twoDenarii'||kind==='runAlongside'||kind==='tellGoodNews'||kind==='riverJoy'||kind==='wellPrayer'||kind==='lowerPitcher'||kind==='whoseDaughter'||kind==='damascusLight'||kind==='straight'||kind==='synagogue'||kind==='vouch'||kind==='voiceAtGate'||kind==='quietHand'||kind==='egyptStay'||kind==='galileeTurn'||kind==='egyptReturn'||kind==='eagleWings'||kind==='thirdDay'||kind==='standFar'||kind==='broken'||kind==='underTree'||kind==='jezebelThreat'||kind==='caveVoice'||kind==='callElisha'||q.stairs||kind==='lastHandful'||kind==='passoverQuestion'||kind==='eldersAtDusk'||kind==='intercept'||kind==='mercy'||kind==='nabalHome'||kind==='spareSaul'||kind==='robeProof'||kind==='familyOath'||q.master||q.elderBrother||kind==='holyGround'||kind==='slowSpeech'||kind==='eldersOfIsrael'||kind==='maryReports'||(kind==='weep'&&!q.turn);
 // A sibling standing at the meeting place can call an idle speaker over.
 // Their own stick always takes priority. A separate tap still delivers the line.
 const speaker=people[0];
 if(dialogue){
   if(pointer||Math.abs(inputs[speaker.p.slot]?.mx||0)>.18){
     q.moved=age;q.guiding=false;
   }
   // Peter cannot cross the locked gate to help an idle Rhoda.
   const waiting=people.slice(1).find(a=>available(a.p)&&(kind==='voiceAtGate'||Math.abs(a.x-x)<1.4));
   // In Egypt the family shelters together. If Joseph gets to shelter
   // first he can call Mary before walking past the doorway.
   q.guidePlayer=waiting?.p;
   q.canGuide=!(kind==='gabriel'&&q.turn===3)&&waiting&&age-(q.moved||0)>(kind==='egyptStay'?.55:2)&&Math.abs(speaker.x-x)>1.5;
   if(q.canGuide&&(!q.elderBrother||q.turn!==3||q.reported)&&(inputs[waiting.p.slot]?.act||inputs[waiting.p.slot]?.jumpP))q.guiding=true;
   if(Math.abs(speaker.x-x)<.35)q.guiding=false;
 }
 for(const a of people){
   const pad=inputs[a.p.slot];
   let dx=(kind==='riverJoy'||kind==='prayer')&&a===speaker&&age<q.until?0:dialogue&&a===speaker&&q.guiding?Math.sign(x-a.x):(mode==='divide'&&a!==people[0]?0:pointer)||pad?.mx||0;
   if(q.comeCloser===a){
     if(Math.abs(dx)>.18||Math.abs(x-a.x)<.55)q.comeCloser=null;
     else dx=Math.sign(x-a.x);
   }
   if(kind==='substitute'&&a===people[1]&&q.turn){
     if(pad?.act||pad?.jumpP)q.stepBack=true;
     if(Math.abs(dx)>.18)q.stepBack=false;
     if(q.stepBack&&a.x>-2.5)dx=-1;
   }
   a.x=Math.max(-9,Math.min(9,a.x+dt*(q.speed?.()||6)*dx));
   if(kind==='westbound'){
     if(a===people[1]&&q.turn<2)a.x=1.05;
     if(a===speaker&&q.turn<2)a.x=Math.min(a.x,-.77);
     if(q.loweredAt==null)a.x=Math.min(a.x,2.15);
   }
   if(kind==='gabriel'&&a===speaker)a.x=Math.min(a.x,1.1);
   if(kind==='prayerRoad'&&a===speaker&&q.turn)a.x=Math.max(1.45,a.x);
   if(kind==='embrace'&&a!==speaker&&q.turn<3)a.x=Math.max(3,a.x);
   if(kind==='substitute'){
     if(a===people[1])a.x=Math.max(q.turn?-3:1,Math.min(1.6,a.x));
     else if(a!==speaker)a.x=Math.min(-3.6,a.x);
     else a.x=Math.min(4.5,a.x);
   }
   if((kind==='intercept'||kind==='mercy')&&a===people[1])a.x=Math.max(kind==='mercy'?2.6:1.6,a.x);
   if(kind==='damascusLight'&&q.turn>=2&&q.turn<q.actions.length&&a===speaker)a.x=0;
   if(kind==='vouch'&&q.turn&&a===people[1]&&!dx&&Math.abs(a.x-speaker.x)>1.75){
     a.x+=Math.sign(speaker.x-a.x)*dt*5;
   }
   if(replyScene&&a===people[1]&&q.turn<2){a.x=kind==='betrayal'?-1.35:2;}
   if(kind==='buyGrain'&&a===people[1])a.x=3.4;
   if(kind==='twoDenarii'&&a===people[1])a.x=3.6;
   if((kind==='runAlongside'||kind==='tellGoodNews'||kind==='lowerPitcher'||kind==='whoseDaughter')&&a===people[1])a.x=3.4;
   if(kind==='straight'&&a===people[1])a.x=4;
   if(kind==='voiceAtGate')a.x=a===people[1]?Math.max(5.22,Math.min(6.6,a.x)):Math.min(3,a.x);
   if(kind==='thirdDay'||kind==='standFar')a.x=Math.min(a.x,4.45);
   if(kind==='holyGround')a.x=Math.min(a===speaker?-.55:-2.9,a.x);
   if(q.deck)a.x=Math.max(-7,Math.min(0,a.x));
   if(mode==='rope'){
     focus.position.y=3.22;q.ready.position.y=3.26;
     a.m.position.z=-1.83;
   }
   const y=mode==='rope'?3.22:q.deck ? .77 : q.stairs ? .24*Math.max(0,Math.min(9,Math.floor(a.x+4.5)+1)):0;
   if(q.procession&&a===people[0]){
     q.mount.position.set(a.x,0,a.m.position.z);
     q.mount.rotation.y=Math.PI;
   }else if(q.mount&&a===people[0]){
     const riding=!q.turn&&a.x<-1.52;
     if(riding)q.mount.position.x=a.x;
     q.mount.position.y=riding&&!S.gentleMotion?.06*Math.abs(Math.sin(age*9)*dx):0;
     q.mount.position.z=a.m.position.z;
     q.mount.rotation.y=dx<0?0:Math.PI;
     if(!riding)q.mount.position.set(-3.1,0,-1.5);
   }
   if(q.surf){
     if((pad?.act||pad?.jumpP||pressJump)&&!a.h)a.v=6.1;
     a.v-=dt*20;a.h=Math.max(0,a.h+dt*a.v);
     const plank=[-4,0,4].some(x=>Math.abs(x-a.x)<1.21);
     a.swimming=!plank&&a.x>-6&&a.x<6;
     if(a.swimming&&a.h===0&&!S.gentleMotion)a.x-=dt*.94;
   }
   if(mode==='watchGuard'&&q.guard.position.x>=-1.8&&q.guard.position.x<=1.8&&Math.abs(a.x)<.7&&Math.abs(a.x-dt*6*dx)>=.7){
     a.x-=dt*6*dx;
   }
   if(q.hurdles){
     const from=a.x-dt*6*dx;
     if((pad?.act||pad?.jumpP||pressJump)&&!a.h)a.v=6.6;
     a.v-=dt*20;a.h=Math.max(0,a.h+a.v*dt);
     if(!a.h)a.v=0;
     if(a.h<.56&&q.hurdles.some(v=>Math.abs(a.x-v)<.54&&Math.abs(from-v)>=.54))a.x=from;
     if(q.camel){
       const camel=q.camel[people.indexOf(a)];
       camel.position.set(a.x,a.h,a.m.position.z);camel.rotation.y=dx<0?0:Math.PI;
     }
   }
   if(q.river){
     // Forgiving hops. Missing a jump leaves the traveler on the last safe stone.
     const from=a.x-dt*6*dx;
     if((pad?.act||pad?.jumpP||pressJump)&&!a.h)a.v=5.9;
     a.v-=dt*20;a.h=Math.max(0,a.h+a.v*dt);
     if(!a.h)a.v=0;
     const distance=x=>Math.abs(x-Math.round(x/2.55)*2.55);
     if(Math.abs(a.x)<3.95&&distance(a.x)>.92&&a.h<.14){
       if(a.v<0)a.x=Math.round(from/2.55)*2.55;
       else a.x=from;
     }
   }
   pose(a,a.x,y+(q.surf?a.h+(a.swimming?-.76:.32):0)+(q.procession&&a===people[0]?1.44:0)+(q.hurdles?a.h+(q.ride?1.45:0):0)+(q.mount&&!q.procession&&a===people[0]&&!q.turn&&a.x<-1.52?1.05:0)+(q.river?a.h+(Math.abs(a.x)<3.95?.34:0):0),dx<0?-1.25:1.25,Math.abs(dx));
   if(kind==='westbound'){
     const lift=.11+.5*Math.min(1,Math.max(0,(a.x-2.48)/3.3));
     a.m.position.y+=lift;a.shadow.position.y+=lift;a.band.position.y+=lift;
     if(a===people[1]&&q.turn<2)a.m.rotation.y=-1.15;
   }
   if(kind==='riverJoy'&&a===speaker)a.m.position.y-=.58*(q.depth||0);
   if(kind==='payBack'&&q.turn===2&&a===speaker&&!dx)a.m.rotation.y=-1.28;
   if(kind==='gabriel'&&a===speaker&&!dx)a.m.rotation.y=q.turn===3&&!q.reader?-1.2:1.2;
   if(kind==='gabriel'&&a!==speaker&&!dx)a.m.rotation.y=a.x<-5?1.16:-1.16;
   if(kind==='prayerRoad'&&a===speaker&&q.turn)a.m.rotation.y=-1.18;
   if(kind==='angryOwners'&&q.turn===2&&a!==speaker&&!dx&&Math.abs(a.x-speaker.x)>1.45){
     a.x+=Math.sign(speaker.x-a.x)*dt*6;
   }
   if(kind==='coinTest'&&!dx)a.m.rotation.y=(a===speaker?q.turn<2:a.x>6)?-1.12:1.12;
   if(kind==='standFar'&&!dx&&a===speaker&&!q.turn)a.m.rotation.y=-1.25;
   if(kind==='quietHand'&&a===speaker&&!dx&&q.turn<2)a.m.rotation.y=-1.25;
   if(kind==='voiceAtGate'&&a===speaker&&!dx&&q.turn>=2&&q.turn<=4)a.m.rotation.y=-1.25;
   if((replyScene&&q.turn<2||kind==='buyGrain'||kind==='twoDenarii'||kind==='runAlongside'||kind==='tellGoodNews'||kind==='lowerPitcher'||kind==='whoseDaughter'||kind==='willGo'||kind==='straight'||kind==='voiceAtGate'||kind==='eagleWings'||kind==='broken'||kind==='callElisha'||kind==='lastHandful'||kind==='passoverQuestion'||kind==='intercept'||kind==='mercy')&&a===people[1]&&!dx)a.m.rotation.y=-1.25;
   if(kind==='prayer'&&a===speaker&&age<q.until){
     const lean=age<4?(S.gentleMotion?.24:.13+.66*Math.sin(age*Math.PI*.75)**2):0;
     a.m.userData.storyActor.body.rotation.x=lean;
     a.m.rotation.y=1.4;
   }
   if(!dx&&(kind==='brother'&&a.role==='Aaron'||kind==='eldersOfIsrael'&&a.role?.startsWith('Elder')))a.m.rotation.y=-1.25;
   if(mode==='rope'&&!dx)a.m.rotation.y=a.x>0?-1.25:1.25;
   if((kind==='embrace'||kind==='maryReports')&&a!==people[0]&&!dx)a.m.rotation.y=-1.25;
   if(kind==='voice'&&q.turn>=2&&a===people[0])a.m.rotation.y=q.turn===4?1.2:-1.2;
   if(kind==='sisters'&&a.role==='Mary'&&!dx)a.m.rotation.y=-1.25;
   if(q.elderBrother&&a!==speaker&&!dx&&a.x>speaker.x&&q.turn<3)a.m.rotation.y=-1.25;
   if(q.stairs){
     focus.position.y=goal>0?2.16:0;
     if(a===people[0]&&!q.reunited){
       const up=kind==='upstairs';
       a.m.rotation.y=up?1.24:-1.24;
       api.posePerson(a.m,{dt,stride:Math.abs(dx),grip:[[-.32,.79,.53],[.32,.79,.53]]});
       q.child.position.set(a.x+(up?.87:-.43),y+(up?.83:.61),.95);
     }
   }
   if(Math.abs(a.x-x)<1.55&&(pad?.act||pad?.jumpP||pressJump))winner=a;
 }
 // A helper can read the next line, but the speaker must reach the scene.
 const near=dialogue?people[0]:people.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
 if(dialogue)winner=!q.guiding&&Math.abs(near.x-x)<1.55&&(pressJump||inputs.some(i=>i?.act||i?.jumpP))?near:null;
 let prompt=(Math.abs(near.x-x)<1.55?tap:near.x<x?'→':'←')+' · '+label;
 const nextStop=mode==='relay'||kind==='westbound'||kind==='gabriel'&&q.turn===3?null:q.actions[q.turn+1];
 if(mode!=='match'&&nextStop&&people.length>1&&Math.abs(nextStop[0]-x)>3&&!q.deck&&!q.stairs){
   q.ready.position.x=nextStop[0];q.ready.visible=true;
   const waiting=people.find(a=>Math.abs(a.x-nextStop[0])<1.1);
   q.ready.scale.y=waiting?.26:.08;
   if(waiting)prompt+=' · P'+(waiting.p.slot+1)+' ready';
   else if(age>2)prompt+=' · Blue = next stop';
 }
 if(kind==='gabriel'&&q.turn===2&&people.length>1){
   const reader=people.slice(1).find(a=>available(a.p)&&Math.abs(a.x+5)<1.22);
   if(reader&&!q.reader){
     q.reader=reader;
     // Mary stays with Gabriel when a reader unfolds the illustration for her.
     q.actions[3][0]=.85;
     q.actions[3][1]='See the picture from P'+(reader.p.slot+1);
     q.ready.visible=false;
     api.bell?.(1);
   }
   prompt+=q.reader?' · Picture ready':' · Reader to blue for our picture';
 }
 if(kind==='gabriel'&&q.turn===3&&!q.reader){
   const reader=people.slice(1).find(a=>available(a.p)&&Math.abs(a.x+5)<1.22);
   if(reader){
     const pad=inputs[reader.p.slot];
     prompt='P'+(reader.p.slot+1)+' · '+actionName(reader.p.device)+' to unfold the picture · Mary can help';
     if(pad?.act||pad?.jumpP)winner=reader;
   }
 }
 if(kind==='littleLunch'&&!q.turn&&people[1]&&available(people[1].p)){
   const andrew=people[1],pad=inputs[andrew.p.slot];
   const child=inputs[people[0].p.slot];
   if(!q.invited&&!child?.act&&!child?.jumpP&&(pad?.act||pad?.jumpP)&&Math.abs(andrew.x+2)<1.45){
     q.invited=true;winner=null;leadSlot=andrew.p.slot;
     api.bell?.(1);
   }
   prompt+=q.invited?' · Andrew leads next':Math.abs(andrew.x+2)<1.45?' · Andrew · '+actionName(andrew.p.device)+' to lead next':' · Andrew, meet him in the ring';
 }
 if(kind==='spareSaul'&&q.turn===1&&!q.stopMen&&people.length>1){
   const friend=people.slice(1).find(a=>available(a.p)&&a.x<=-2);
   if(friend){
     prompt+=' · P'+(friend.p.slot+1)+' · '+actionName(friend.p.device)+' to signal retreat';
     const pad=inputs[friend.p.slot];
     if(pad?.act||pad?.jumpP){
       q.stopMen=true;winner=null;
       prompt='The men fall back · David, go to them';
     }
   }
 }
 if(kind==='eldersOfIsrael'&&q.turn===1&&people[1]&&available(people[1].p)){
   const help=inputs[people[1].p.slot];
   if(!q.signaled&&(help?.act||help?.jumpP)){
     q.signaled=true;winner=null;
     if(!S.gentleMotion)api.bell?.(1);
   }
   prompt+=q.signaled?' · Moses raised the staff':' · Moses · '+actionName(people[1].p.device)+' to raise the staff';
 }
 if(q.elderBrother&&q.turn===3&&people.length>1){
   const messenger=people.slice(1).find(a=>available(a.p)&&Math.abs(a.x-7)<1.4);
   if(messenger&&!q.reported&&(inputs[messenger.p.slot]?.act||inputs[messenger.p.slot]?.jumpP)){
     q.reported=true;q.hearsWord.rotation.y=-1;
     api.bell?.(1);winner=null;
   }
   prompt+=q.reported?' · Saul heard the news':messenger?' · '+actionName(messenger.p.device)+' to tell Saul':' · Soldier → Tell Saul';
 }
 if(dialogue&&q.canGuide&&(!q.elderBrother||q.turn!==3||q.reported))prompt=q.guiding?'Coming over…':kind==='voiceAtGate'?
   'P'+(q.guidePlayer.slot+1)+' · '+actionName(q.guidePlayer.device)+' to help Rhoda':tap+' · Call '+speaker.role+' over';
 if(kind==='substitute'&&q.turn===1){
   const ben=people[1],judah=people[0];
   if(ben){
     if(ben.x<=-1.8&&!q.beside){
       q.beside=true;api.bell?.(1);
     }
     q.ready.position.x=-2.5;q.ready.visible=!q.beside;
     if(!q.beside&&judah.x<2.3)prompt+=' · Benjamin ← or '+actionName(ben.p.device);
     // A tap to move Benjamin must not also speak for Judah.
     const lead=inputs[judah.p.slot];
     if(!q.beside&&!pressJump&&!lead?.act&&!lead?.jumpP)winner=null;
   }
   if(judah.x>q.younger.position.x){
     api.posePerson(judah.m,{dt,grip:[[-.48,.97,.44],[.48,.97,.44]],expression:'worry'});
     q.younger.rotation.y=1.23;
   }
 }
 if(q.surf&&Math.abs(near.x-x)>1.55)prompt='→ Swim or tap '+tap+' to leap between planks';
 if(q.current&&!S.gentleMotion)q.speed=()=>4.9+1.8*Math.cos(age*3);
 if(mode==='watchGuard'&&Math.abs(near.x)<1&&Math.abs(q.guard.position.x)<=1.8)prompt='Stay hidden · Move when the guard passes';
 if(q.surge&&Math.abs(near.x-x)>=1.55)prompt=people.length>1?'→ Crowd surge · A friend on the left can tap '+tap:'→ Keep moving between shouts';
 if((q.river||q.hurdles)&&Math.abs(near.x-x)>=1.55)prompt+=' · Move and tap '+tap+' to hop';
 setHint(prompt);
 if(q.until&&age<q.until){setHint(q.waitLabel||'Stay with Elijah');return;}
 if(q.deck&&q.turn===1){
   const pullers=people.filter(a=>a.x>-2&&(inputs[a.p.slot]?.mx>.2||inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP||pointer>0||pressJump));
   q.meter=Math.min(1,q.meter+dt*.44*pullers.length+(winner ? .09 : 0));
   q.netAtShore.position.y=.38+q.meter*.48;
   setHint('→ Pull the net together · '+Math.round(q.meter*100)+'% · or tap '+tap);
   if(q.meter<1)return;
   winner=winner||pullers[0]||people[0];
 }
 if(mode==='reunion'){
   const first=people[0],second=q.sibling,name=kind==='brother'?'Aaron':'Benjamin';
   const close=a=>Math.abs(a.x-x)<1.55;
   const together=close(first)&&(!second||close(second));
   const brother=close(first)?first:second&&close(second)?second:null;
   q.waitingForBrother=brother?(q.waitingForBrother||age):0;
   // A sibling can walk in from the other side or invite an idle brother over.
   const invite=brother&&age-q.waitingForBrother>=2;
   if(kind==='embrace'&&second&&!together&&invite){
     // Walk an idle sibling in. A drifting stick cannot stall the family forever.
     if(!q.calledAt&&(winner||pressJump||inputs.some(i=>i?.act||i?.jumpP))){
       q.comeCloser=brother===first?second:first;
       q.calledAt=age;
     }
     if(q.calledAt&&age-q.calledAt<2.25){
       setHint('Coming closer…');
       return;
     }
   }
   if(!together&&!invite){
     setHint(second?first.role+' and '+name+' · Meet on the gold ring':'→ Walk over to '+name);
     return;
   }
   setHint(tap+(together||q.calledAt?' · Embrace '+name:' · Call your brother over'));
   if(!winner&&inputs.some(i=>i?.act||i?.jumpP))winner=brother;
   if(kind==='brother'&&second&&together&&winner===second&&leadSlot===hostSlot){
     const reply=inputs[second.p.slot],other=inputs[first.p.slot];
     if((reply?.act||reply?.jumpP)&&!other?.act&&!other?.jumpP){
       leadSlot=second.p.slot;returningMoses=first.p.slot;
     }
   }
 }
 if(q.hymn){
   const h=q.hymn,ring=h.rings[q.turn],note=h.tune[q.turn];
   if(Math.abs(near.x-x)>=1.55)return;
   if(h.heard!==q.turn){
     h.heard=q.turn;h.reply=age+.36;
     api.bell?.((note+1)%3);
     ring.scale.setScalar(1.35);
   }
   // One short call, then any friend can echo it. There is no missed beat.
   const singers=people.filter(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
   for(const singer of singers)h.voices.add(singer.p.slot);
   if(h.reply){
     setHint('Listen · Then answer with '+tap);
     if(singers.length||pressJump)h.queued=true;
     return;
   }
   setHint(tap+' · Answer the song'+(people.length>1?' · Sing together for harmony':''));
   if(!singers.length&&!pressJump&&!h.queued)return;
   h.queued=false;
   api.bell?.(note);
   if(h.voices.size>1){
     api.bell?.((note+2)%3);
     ring.scale.setScalar(1.38);
     h.echoes++;
   }
   h.voices.clear();
   winner=near;
 }else if(mode==='beat'){
   if(!q.pulse){
     const pulse=q.pulse=group(x,.1,0);
     for(let j=0;j<8;j++){
       const theta=Math.PI*j/4;
       oval(Math.cos(theta),.08,Math.sin(theta),.085,.085,.085,gold,pulse);
     }
   }
   const ring=q.pulse;
   ring.visible=true;ring.position.x=x;
   ring.scale.setScalar(S.gentleMotion?1:1.02-.32*Math.sin(age*4));
   focus.visible=true;
   if(Math.abs(near.x-x)<1.55){
   const ready=S.gentleMotion||Math.sin(4*age)>.04||(q.misses||0)>=2;
   focus.visible=ready;
   setHint((ready?'Gold! '+tap:'Wait for gold')+' · '+label);
   if(winner&&!ready){q.misses=(q.misses||0)+1;return;}
   }
 }
 if(mode==='divide'){
   // Each controller can set a split. Resolve simultaneous inputs together.
   const moved=a=>Math.abs(inputs[a.p.slot]?.mx||0)>.15;
   const pressed=a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP;
   const split=a=>Math.max(0,Math.min(8,Math.round(a.x/1.25)+4));
   const attempt=people.filter(pressed);
   if(pressJump)attempt.push(people[0]);
   winner=attempt.find(a=>split(a)===4);
   const chooser=winner||attempt[0]||people.find(moved)||q.chooser||people[0];
   q.chooser=chooser;
   if(attempt.length&&!winner)q.misses=(q.misses||0)+1;
   const count=split(chooser);
   q.divider.position.x=(count-4)*1.25;
   focus.visible=q.misses>=2;
   setHint('P'+(chooser.p.slot+1)+' · ← '+count+' | '+(8-count)+' → · '+(count===4?tap+' · Give half':q.misses?'Make both sides equal':'Move to divide the sacks'));
 }
 if(mode==='match'){
   const options=[-5,5,0];
   const selected=options.findIndex(v=>people.some(a=>Math.abs(a.x-v)<1.5&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP||pressJump)));
   if(selected>=0&&!winner){q.misses=(q.misses||0)+1;api.bell?.(0);}
   focus.visible=q.misses>=2;
   const atOption=a=>options.some(v=>Math.abs(a.x-v)<1.5);
   const browse=people.find(a=>atOption(a)&&Math.abs(inputs[a.p.slot]?.mx||0)>.15)||people.find(a=>Math.abs(a.x-x)<1.5)||people.find(atOption);
   const j=browse?options.findIndex(v=>Math.abs(browse.x-v)<1.5):-1;
   const help=q.misses>=2?' · Follow gold':q.misses?' · Try again':'';
   setHint(label+'?  '+(j<0?'← Explore the three answers →':(people.length>1?'P'+(browse.p.slot+1)+' ':'')+q.answers[j]+' · '+tap)+help);
 }
 if(mode==='roll'||mode==='unwind'){
   const rolling=mode==='roll',direction=rolling||q.turn?1:-1;
   if(!q.grip&&Math.abs(near.x-x)<1.55){
     setHint(tap+' · '+label);
     if(winner)q.grip=winner;
     return;
   }
   if(!q.grip)return;
   const force=people.reduce((n,a)=>{
     const i=inputs[a.p.slot];
     return n+Math.max(0,direction*(i?.mx||0))*dt*.46+((i?.act||i?.jumpP) ? .116 : 0);
   },0);
   q.meter=Math.min(1,q.meter+force+Math.max(0,direction*pointer)*dt*.46+(pressJump?.116:0));
   if(rolling){
     q.stone.position.x=5+3*q.meter;
     q.stone.rotation.z=-2.52*q.meter;
   }else{
     const start=q.turn?3:0;
     q.bands.slice(start,q.turn?5:3).forEach(m=>m.scale.x=m.scale.z=1+.62*q.meter);
   }
   const puller=q.grip;
   puller.x=x+direction*q.meter*(rolling?3:2);
   pose(puller,puller.x,0,rolling?1.3:-direction*1.3,.6);
   setHint((direction>0?'→':'←')+' '+(rolling?'Push together':'Pull the cloth')+' · or tap '+tap+' · '+Math.round(q.meter*100)+'%');
   if(q.meter<1)return;
   winner=q.grip;q.grip=null;
 }
 if(mode==='crew'){
   let active=0;
   const jobs=[];
   for(const [i,[postX,task]] of q.jobs.entries()){
     const helper=people.find(a=>Math.abs(a.x-postX)<1.48);
     q.lamps[i].visible=!!helper;
     if(!helper)continue;
     active++;
     jobs.push('P'+(helper.p.slot+1)+' '+task);
     if(inputs[helper.p.slot]?.act||inputs[helper.p.slot]?.jumpP)q.meter+=.036;
   }
   q.meter=Math.min(1,q.meter+dt*.128*active+(pressJump&&active ? .045 : 0));
   setHint((jobs.join(' · ')||'Stand at any lantern')+' · '+Math.round(q.meter*100)+'%');
   if(q.meter<1)return;
   winner=near;
 }
 if(mode==='teamPull'){
   const grip=people.find(a=>Math.abs(a.x-x)<1.55);
   const mates=people.filter(a=>a!==grip&&Math.abs(a.x+x)<1.55);
   if(people.length>1&&x){q.ready.visible=true;q.ready.position.x=-x;q.ready.scale.y=mates.length?.38:.1;}
   if(!grip)return;
   const taps=people.filter(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP).length;
   q.meter=Math.min(1,q.meter+dt*(.26+.15*mates.length)+.085*(taps+(pressJump?1:0)));
   setHint(label+' · Stay or tap '+tap+(people.length>1?' · Blue helps':'')+' · '+Math.round(q.meter*100)+'%');
   if(q.meter<1)return;
   winner=grip;
 }
 if(mode==='balance'){
   const effort=people.filter(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP).length;
   const atFord=Math.abs(near.x-x)<1.55;
   if(atFord){
     q.meter=Math.min(1,q.meter+dt*.085+Math.min(2,effort+(pressJump?1:0))*.12);
     const dawn=q.meter;
     scene.background.setRGB(.06+dawn*.9,.09+dawn*.48,.18+dawn*.19);
     sun.intensity=.45+dawn*.61;
     setHint('Stay close · Tap '+tap+' together · Dawn '+Math.round(100*dawn)+'%');
     if(dawn<1)return;
   }
 }
 if(mode==='watchGuard'&&Math.abs(near.x-x)<1.55&&Math.abs(q.guard.position.x-x)<2.6){
   setHint('Wait in cover · Tap '+tap+' when the guard passes');return;
 }
 if(mode==='rope'&&!q.turn){
   // Each pair of ropes holds its position. A lone friend can cross safely.
   const holders=[-3,3].map(at=>people.filter(a=>Math.abs(a.x-at)<1.45));
   holders.forEach((team,i)=>{
     if(!team.length||q.ends[i]>=.23)return;
     const tug=pressJump||team.some(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
     q.ends[i]=Math.min(.23,q.ends[i]+dt*.078+(tug?.035:0));
     if(q.ends[i]===.23)api.bell?.(i+1);
   });
   const [left,right]=q.ends.map(v=>v===.23?'✓':Math.floor(v/.23*100)+'%');
   q.meter=(q.ends[0]+q.ends[1])/.46;
   q.ready.visible=q.ends.every(v=>v<.23);
   q.ready.position.x=3;q.ready.scale.y=holders[1].length?.28:.09;
   goal=focus.position.x=q.ends[0]===.23?3:-3;
   setHint('← '+left+' · Stand by each rope or tap '+tap+' · '+right+' →');
   if(q.meter<1)return;
   winner=holders[0][0]||holders[1][0];
 }else if(mode==='rope'&&Math.abs(near.x-x)<1.55){
   const help=people.some(a=>a!==near&&Math.abs(a.x-x)<1.55);
   q.meter=Math.min(1,q.meter+dt*(help?.52:.28)+(winner?.15:0));
   q.ends.fill(.23+.77*q.meter);
   setHint(label+' · Stay or tap '+tap+' · '+Math.round(100*q.meter)+'%');
   if(q.meter<1)return;
   winner=near;
 }
 if(mode==='relay'||mode==='harmony'){
   const together=mode==='relay';
   const nearby=people.filter(a=>Math.abs(a.x-x)<1.55);
   if(nearby.length){
     const taps=people.filter(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP).length+(pressJump?1:0);
     const supporters=Math.max(q.partnerUntil>age?1:0,people.filter(a=>!nearby.includes(a)&&Math.abs(a.x+x)<1.55).length);
     if(together&&people.length>1&&x){
       q.ready.position.x=-x;q.ready.visible=true;q.ready.scale.y=supporters?.34:.09;
     }
     const previous=q.meter;
     q.meter=Math.min(1,previous+(together?dt*(.45+.29*(nearby.length-1)+.55*supporters)+.065*taps:.187*taps));
     if(Math.floor(q.meter*5)>Math.floor(previous*5))api.bell?.([0,1,2,1,0,2][Math.floor(q.meter*5)]);
     setHint((together?(people.length>1?'Stay on gold · Help on blue':'Stay on gold'):'Tap '+tap+' to join')+' · '+Math.round(q.meter*100)+'%');
     if(q.meter>=1)winner=nearby[0];
   }
   if(q.meter<1)return;
 }
 if(mode==='hold'){
   const helpers=people.filter(a=>Math.abs(a.x-x)<1.55).length;
   q.meter=Math.min(1,q.meter+dt*Math.min(2,helpers)*.52);
   if(helpers)setHint(label+' · '+Math.round(q.meter*100)+'%'+(q.meter===1?' · '+tap:''));
   if(q.meter<1)return;
 }
 if(winner&&age>.48){
   if(q.pulse)q.pulse.visible=false;
   if(!S.level.solemn&&!quietKinds.has(kind)&&mode!=='harmony'&&!q.hymn)api.bell?.(melodies[S.level.id[0]]?.[q.turn%3]??0);
   q.partnerUntil=0;q.misses=0;q.meter=0;q.speaker=kind==='frogCourt'?(q.turn===1?null:people[0]):kind==='embrace'?people[0]:winner;q.ready.visible=false;
   if(q.master){
     q.speakingMaster=result.startsWith('Jesus:')||result.startsWith('Gabriel:');
     q.speaker=q.speakingMaster||result.startsWith('Angels:')?null:people[0];
     if(kind==='coinTest'&&q.turn===2)q.speaker=people[1]||null;
     if(kind==='littleLunch')q.speaker=q.turn===0?people[1]:null;
   }
   if(['holyGround','slowSpeech','eldersOfIsrael'].includes(kind))q.speaker=/^(Moses|Aaron):/.test(result)?people[0]:null;
   if(kind==='westbound')q.speaker=q.turn===0?people[1]:null;
   if(kind==='prayerRoad'||kind==='angryOwners')q.speaker=null;
   if(kind==='prayerRoad'&&q.turn===1){
     winner.m.rotation.y=-1.18;
   }
   if(kind==='payBack'&&q.turn===2){q.speaker=null;q.verdictAt=age;}
   if(kind==='caveVoice')q.speaker=q.turn===1?people[0]:null;
   if(kind==='underTree'||kind==='egyptStay'||kind==='nightWarning'||kind==='egyptReturn')q.speaker=null;
   if(kind==='eagleWings'||kind==='standFar'||kind==='broken')q.speaker=people[/^(Joshua|Israelites):/.test(result)?1:0]||null;
   if(kind==='lastHandful')q.speaker=people[result.startsWith('Widow:')?0:1]||null;
   if(kind==='runAlongside'||kind==='tellGoodNews')q.speaker=people[result.startsWith('Official:')?1:0]||null;
   if(kind==='lowerPitcher'||kind==='whoseDaughter'||kind==='willGo')q.speaker=people[result.startsWith('Rebekah:')?0:1]||null;
   if(kind==='damascusLight'||kind==='straight')q.speaker=/^(Saul|Ananias):/.test(result)?people[0]:null;
   if(kind==='voiceAtGate')q.speaker=q.turn===0?people[1]:q.turn===2?people[0]:q.turn===3?(q.responder||people[3]):null;
   if(kind==='voiceAtGate')q.responder=null;
   if(kind==='homecoming')q.speaker=people[q.turn]||null;
   if(replyScene||kind==='passoverQuestion')q.speaker=people[q.turn]||null;
   if(kind==='intercept'||kind==='mercy')q.speaker=/^(Abigail|David):/.test(result)?people[0]:null;
   if(kind==='spareSaul'||kind==='robeProof')q.speaker=result.startsWith('David:')?people[0]:null;
   if(q.elderBrother)q.speaker=result.startsWith('David:')?people[0]:null;
   if(kind==='weep')q.speaker=!q.turn?people[0]:null;
   if(kind==='maryReports'||kind==='nightWatch'||kind==='inspectWall')q.speaker=result.startsWith('Mockers:')?null:people[0];
   act?.(winner);$('div').textContent=result;
   q.turn++;q.wait=.01;focus.visible=false;
   const next=q.actions[q.turn];
   q.walkOn=!!next&&!['westbound','angryOwners','embrace','frogCourt','voiceAtGate'].includes(kind)&&!mode&&!next[4]&&Math.abs(next[0]-x)>3&&!S.level.solemn&&
     (!quietKinds.has(kind)||kind==='weep'&&q.turn===2)&&!['fallFruit','betrayal','midnightSong'].includes(kind);
   if((kind==='westbound'||q.master||q.elderBrother||kind==='maryReports'||kind==='holyGround'||kind==='slowSpeech')&&next&&next[0]===x)setHint(tap+' · '+next[1]);
   else setHint((quietKinds.has(kind)||S.level.solemn?'':'P'+(winner.p.slot+1)+' ✓ · ')+
     (q.walkOn?'Move '+(next[0]>x?'→':'←')+' or tap '+tap:tap+' to continue'));
   if(Speech.on()){
     const voice=result.match(/^(Gabriel|Andrew|Bezalel|Aholiab|Weaver|Craft worker|Darius|Daniel|Isaac|Abraham|Samaritan|Philip|Official|Family|Servant|Rebekah|Saul|Ananias|Peter|Rhoda|Believers|Angel|Joshua|Israelites|Widow|Elijah|Abigail|Eliab|David|Jesus|Mary|Paul and Silas|Pharaoh|Moses|Joseph|Martha|Mary Magdalene|Angels|Aaron|Mockers|Nehemiah): /);
     Speech.say(voice?result.slice(voice[0].length):result,kind==='passoverQuestion'&&q.turn===2?'Mother':voice?.[1]||line.role);
   }
   if(q.turn<q.actions.length){goal=q.actions[q.turn][0];focus.position.x=goal;}
   else focus.visible=false;
 }
}

 function stageBeat(){
   const k=kind,id=S.level.id;
   const q=set={pads:[],motion:[],meter:0,beat:0,scroll:0};
   const add=(x,y,w,c=0xae7948)=>{
     const p={x,y,w};q.pads.push(p);
     box(x,y-.26,0,w,.5,3,c);
     box(x,y-.04,0,w,.09,3,0xf1cf87);
     for(const side of [-1,1])post(x+side*w*.39,y/2-.36,1,.105,y+.85,wood);
     return p;
   };
   function basket(x,z){
     q.basket=group(x,.14,z);
     for(let i=0;i<5;i++)oval(0,i*.088,0,.74+i*.062,.13,.42+i*.06,i%2?wood:0xc78843,q.basket);
     oval(0,.54,0,.64,.23,.34,white,q.basket);
     oval(-.39,.64,0,.22,.22,.21,0xaa6444,q.basket);
     oval(-.39,.61,.2,.046,.053,.02,0x582c2d,q.basket);
     q.motion.push(t=>q.basket.rotation.z=.023*Math.sin(t*2));
   }
   if(k==='spring'){
     // Jumping is optional. Each drop wakes a fish in the river below it.
     q.splashes=0;
     q.drops=[-5,-.75,3.5].map(x=>{
       const drop=group(x,2.8,0),fish=draw('fish',x,-.36,1.95);
       fish.scale.setScalar(.56);
       oval(0,0,0,.24,.3,.23,0x226aa5,drop);
       oval(0,.04,.04,.2,.28,.22,0x6ce2ff,drop);
       oval(.07,.11,.24,.05,.08,.04,white,drop);
       const spot={x,drop,fish};
       q.motion.push(t=>{
         drop.position.y=2.8+.1*Math.sin(4*t+x);
         if(spot.at==null)return;
         const u=S.gentleMotion?1:Math.min(1,(age-spot.at)/.85);
         fish.position.set(x+1.3*u,-.32+2.1*u*(1-u),1.95);
         fish.rotation.z=u===1?0:.88-1.76*u;
       });
       return spot;
     });
   }
   if(id==='3-1'&&(k==='hush'||k==='call')){
     basket(3,1.25);
     for(const x of [-9,-6,-1,1,7,9])draw('reeds',x,0,-1.6);
     for(let j=0;j<3;j++){
       const ring=mesh('cry',()=>new T.TorusGeometry(.46,.032,6,20),white,2.5,1.2,1.3);
       q.motion.push(t=>{const u=(t*.57+j/3)%1;ring.position.y=1.34+u;ring.scale.setScalar(.18+u*.62);ring.visible=u<.78;});
     }
     goal=2;focus.position.x=2;
   }
   if(id==='3-1'&&k==='path'){
     const boy=person('youngMoses',0,0,0,0xb05531,true,.57);
     q.motion.push(()=>boy.position.x=people[0].x+.95);
   }
   const route=['ford','bank','dash','ridge','path','lookout','pages'].includes(k);
   if(route){
     goal=k==='pages'?8:k==='lookout'?13:25;
     prop.position.x=goal;
     for(let x=14;x<44;x+=6){
       oval(x,-2,-12,8,5,6,0x668360);
       if(x%4===2)tree(x,-5);
     }
     box(28,-1.2,0,29,2,13,ground);
     box(27,-.43,.3,25,.85,4.6,0xe6be82);
     const rows={
       ford:[[-4,.32,3.5],[0,.96,3.1],[3.6,1.42,2.3],[7.3,.63,3.6],[11.6,1.17,2.9],[16,.42,2.9],[20.2,1.32,3.4],[24.5,.64,4]],
       bank:[[-4,.6,4],[.5,1.4,3],[5,.8,3],[10,1.8,4],[15,1,3],[20,.5,4]],
       dash:[[-2,.6,5],[4,1.3,4],[8,1.95,3],[14,.85,5],[20,1.25,4]],
       ridge:[[-4,.75,4],[0,1.65,3],[5,2.65,4],[10,2.1,3],[15,1.25,4],[20,.7,4]],
       lookout:[[-5,.8,4],[-1,1.65,4],[3,2.55,4],[7,3.25,4],[12,3.9,6]],
       path:[[0,.7,4],[6,1.25,5],[12,.75,3],[18,.7,4]],pages:[[1,.5,3],[4,1.15,3],[7.5,1.9,4]]
     };
     if(line.routeStyle){
       const theme=line.routeStyle;
       const layout={
         olive:[[-4,.6,4],[1,1.25,3],[6,2,4],[11,1.5,3],[16,.8,4],[21,.5,4]],
         ridgeRun:[[-3,.5,4],[2,1.2,4],[7,2,4],[12,2.55,3],[17,1.6,3],[22,.5,4]],
         port:[[-3,.5,3],[.7,.9,3.5],[5,.62,4],[10,1.5,3],[15,.8,4],[20,1.4,4]],
         market:[[-2,.9,3],[2,1.55,3.2],[7,.84,4],[12,1.62,3],[16,1.1,3],[21,.5,4]],
         archive:[[-4,.6,3],[0,1.4,3.6],[5,2,4.4],[10,1.35,3],[15,2.1,4],[20,1,4]],
         camp:[[-3,.5,4],[1,.78,3],[6,1.3,5],[12,.7,4],[16,1.41,3.7],[21,1.2,3.6]],
         scaffold:[[-5,1.1,3],[-1,2.1,4],[4,3,4],[9,2.4,4],[14,1.8,4],[19,1.2,4],[23,.61,3]]
       };
       rows.path=layout[theme];
       // The archive scroll and the ship's banner stay with the front runner.
       if(theme==='archive'||theme==='port'){
         const token=draw(theme==='archive'?'scroll':'cloth',0,0,0);
         token.scale.setScalar(.48);
         q.motion.push(()=>{const leader=people.reduce((a,b)=>a.x>=b.x?a:b);token.position.set(leader.x-.58,leader.h+1.15,1);});
       }
       for(let j=0;j<7;j++){
         const x=j*5-4;
         if(theme==='olive'||theme==='ridgeRun'){
           tree(x,-3);
           if(theme==='olive')for(const dx of [-.6,.3,.7])oval(x+dx,3,-1.82,.09,.15,.09,0x3b3841);
           else box(x,1.2,-4,5.1,2.4,.45,0xb97c53);
         }else if(theme==='market'){
           box(x,.55,-3,3.7,1.1,1.35,wood);
           for(let i=-2;i<=2;i++)box(x+i*.77,2.65,-3,.77,.22,2,i%2?white:0xb94d43).rotation.x=.21;
           for(const d of [-1,1])post(x+d*1.62,1.35,-3,.07,2.7,wood);
           draw(j%2?'grain':'bread',x,1.17,-3);
         }else if(theme==='archive'){
           post(x,2.75,-3,.46,5.5,0xeac78d);box(x,5.55,-3,5.1,.32,1.36,gold);
           box(x+2.5,2,-4,3,4,.42,0x803c41);
           for(let i=0;i<4;i++)box(x+2.5,.68+i,-3.66,2.7,.11,.34,wood);
         }else if(theme==='port'){
           box(x,.02,-2.9,5,.14,3.56,0x347da3);
           post(x,1.14,-3,.13,2.3,wood);
           const boat=draw('boat',x+2,.32,-4);
           q.motion.push(t=>boat.position.y=.33+.18*Math.sin(j+t*2));
         }else if(theme==='camp'){
           draw('tent',x,.1,-3);const family=person('campRunner'+j,x,0,-1.65,0x487991,j%2===0,.84);
           q.motion.push(t=>family.position.x=x+Math.min(6,t*1.14));
         }else{
           post(x,2.5,-3,.16,5,wood);box(x,4.3,-3,5,.17,.5,wood);
           box(x+2.4,2.5,-3,.17,6,.17,wood).rotation.z=.92;
           box(x,3.65,-2,.5,.5,.1,gold).rotation.z=Math.PI/4;
         }
       }
     }
     rows[k].forEach(([x,y,w])=>add(x,y,w,k==='pages'?white:k==='ford'?0x766650:wood));
     // One optional tune per family. A landing by any traveler counts once.
     if(k==='path'&&!S.level.solemn&&id!=='7-3'){
       q.notes=0;
       for(const i of [0,Math.floor(q.pads.length/2),q.pads.length-1]){
         const p=q.pads[i],note=p.note=group(p.x,p.y+1.05,-.72);
         oval(-.12,0,0,.23,.17,.14,gold,note);
         post(.06,.34,0,.055,.7,gold,note);
         box(.23,.61,0,.36,.19,.12,gold,note).rotation.z=-.28;
         p.lit=box(p.x,p.y-.12,1.52,p.w,.2,.06,0x48d9ab);
         p.lit.visible=false;
         q.motion.push(t=>note.position.y=p.y+1.05+.1*Math.sin(t*3+i));
       }
     }
     if(k==='ford'){
       box(9,-.064,0,32,.24,7,0x3987a0);
       for(let j=0;j<34;j++){
         const stripe=box(-7+j,.081,0,1.18,.025,.06,0xc2edea);
         q.motion.push(t=>stripe.position.z=((t*1.9+j*11.7)%6.5)-3.25);
       }
       for(const j of [-6,7,19,23])draw('reeds',j,.12,-2.8);
       const flock=[draw('sheep',-6,0,-1.1),draw('sheep',-8,0,-1.1)];
       q.motion.push(t=>flock.forEach((m,i)=>{
         m.rotation.y=Math.PI;
         m.position.x=Math.max(...people.map(a=>a.x))-1.5-i*1.9;
         m.position.y=.11+Math.abs(Math.sin(4*t+i))*.34;
       }));
     }
     if(k!=='lookout'&&k!=='pages'&&k!=='ford'){
       for(const x of [0,6,12,goal-3])box(x,.3,0,.45,.6,3.3,0x914328);
     }
     q.top=k==='lookout'?3.9:k==='pages'?1.9:k==='ford'?.64:0;
     if(k==='lookout')prop.position.y=q.top;
     if(k==='bank'||k==='lookout'){
       box(9,.01,3.85,54,.07,3.2,0x3294ba);
       for(let i=0;i<45;i++)box(i-11,.06,3.3+.84*Math.sin(i*7),.62,.04,.084,0xb8f3ed);
       for(let i=0;i<13;i++)draw('reeds',i*3-9,0,-1.33);
       basket(k==='bank'?goal:13,3.75);
       if(k==='lookout')person('princess',14,0,1.4,0xc07437,true);
     }
     if(k==='pages'){
       for(const d of [-1,1]){
         box(7.5+d*.82,2.86,-1.2,1.8,2.13,.19,0x6c2438).rotation.y=-d*.24;
         box(7.5+d*.8,2.9,-1.04,1.69,1.98,.16,white).rotation.y=-d*.24;
         for(let i=0;i<5;i++)box(7.5+d*.81,2.48+i*.21,-.66,1.22,.042,.04,wood);
       }
       box(7.5,3,-.54,.1,2.1,.1,gold);
       prop.visible=false;
     }
     if(id==='6-4'&&k!=='pages')draw('boat',-6,0,-2);
     if(id==='4-3'&&k==='dash'){
       for(let j=0;j<5;j++){
         const soldier=person('retreat'+j,5+j*2,0,-1.7,0x763b38);
         q.motion.push(t=>{soldier.position.x=5+j*2+4.7*t;soldier.rotation.y=1.5;api.posePerson(soldier,{dt:.016,stride:1});});
       }
     }
     if(id==='7-5'&&k==='dash'){draw('stone',27,0,-1);draw('linen',24,0,-1);}
     focus.position.set(goal,q.top,0);
   }
   if(id==='4-2'&&k!=='pages'){
     for(const x of [-6,6]){
       box(x,1.78,-3,10,4.3,.4,0xa67456);box(x,4,-3,10.4,.21,.9,wood);
       for(const d of [-1,1])post(x+d*4.8,1.94,-2.55,.18,4.2,0x734726);
       const lamp=oval(x,2.66,-2.55,.28,.44,.21,0xffca52);
       q.motion.push(t=>lamp.scale.y=.47+.04*Math.sin(6*t));
       draw('bed',x,0,-1.6);
     }
     if(!people.some(a=>a.role==='Eli'))q.elder=person('play-Eli',6,.28,-.9,0xa97440);
     if(k==='call'){
       q.dawn=true;q.turn=0;q.cue=.45;
       goal=4.35;
       if(people[1])people[1].x=6;
       q.words=[
         ['Eli','Samuel, my son!','Call Samuel'],
         ['Samuel','Here I am.','Answer Eli'],
         ['Eli','What did the LORD tell you? Please hide nothing from me.','Ask about the vision'],
         ['Samuel','The LORD will judge your family. You knew what your sons did and did not restrain them.','Tell Eli everything'],
         ['Eli','He is the LORD. Let him do what is good in his eyes.','Accept the message']
       ];
     }
     if(line.object==='elder'||line.object==='bed')prop.visible=false;
     if(k==='hush'||k==='listenFor')goal=-6;
     if(k==='echo'||k==='listenFor'||k==='third')people.forEach((a,i)=>a.x=6-i*.8);
     if(k==='echo'||k==='third')goal=-6;
     focus.position.x=goal;
   }
   if(id==='5-6'&&k==='kneel'){
     // A split stage keeps the prayer and the hearing in separate places.
     q.windowCase=true;q.turn=0;
     goal=5;focus.position.x=goal;prop.position.set(5,0,-1.7);
     people[0].x=.5;
     q.king=people[1]||makeActor(people[0].p,1,'Darius',1);
     q.king.x=-6.8;
     q.crown=group(-6.8,1.7,-.59);
     post(0,0,0,.38,.17,gold,q.crown);
     for(let i=0;i<7;i++)post(.3*Math.cos(.898*i),.12,.3*Math.sin(.898*i),.055,.17,gold,q.crown);
     for(const x of [-8.4,-1.45]){
       post(x,1.65,-2,.24,3.3,white);
       box(x,3.3,-2,.78,.26,.8,gold);
     }
     box(-4.93,3.6,-2,8.1,.36,1.1,0x76426b);
     box(-5,.06,-.7,7,.06,2.9,0x953552);
     q.law=draw('scroll',-7.7,.25,-1.55);
     q.law.scale.setScalar(.8);
     q.watchers=[0,1].map(i=>person('accuser'+i,7+i*1.25,0,-1.3,i?0xa34032:0x62425c));
     q.lamps=[0,1,2].map(i=>oval(4.25+.75*i,3.48,-1.5,.19,.19,.19,gold));
     q.lamps.forEach(m=>m.visible=false);
     people.slice(2).forEach((a,i)=>{a.x=-6+i*1.65;a.m.position.z=1.4;});
   }
   if(id==='5-6'&&['vigil','call','rescue','slide'].includes(k)){
     // Cutaway under the palace. Leave a clear window around Daniel.
     box(0,1.29,-2.55,22,2.62,.4,0x443339);
     for(const d of [-1,1])for(let i=0;i<5;i++){
       oval(d*(8-Math.sin(i)*.48),i*.53,-.55,1.37,.67,1.3,i%2?0x8e7167:0x755652);
     }
     for(const d of [-1,1]){
       const key='denLion'+d;
       if(!cast.has(key))cast.set(key,api.animalMesh('lion'));
       const m=cast.get(key);stage.add(m);m.position.set(d*4.7,0,.15);m.rotation.y=-d*.88;
       q.motion.push(t=>{
         const near=k==='vigil'&&!q.turn&&t?Math.min(1,t/2)*Math.min(1,Math.max(0,1-(t-2.6))) : 0;
         m.position.x=d*(4.7-Math.min(1,near)*.76);
         m.rotation.y=-d*(.88+.18*Math.sin(t*1.2));m.scale.set(1.12,1.1+.02*Math.sin(t*2+d),1.12);});
     }
     if(k!=='rescue'&&!people.some(a=>a.role==='Daniel'))q.waitingDaniel=person('Daniel',-.86,0,.08,0x2b6484);
     if(k==='vigil'||k==='call'){
       const mark=post(0,.02,0,.74,.045,0x64c7e4);
       q.motion.push(t=>mark.scale.x=mark.scale.z=.74+.08*Math.sin(t*3));
       const angel=person('messenger',1.05,0,0,white);
       q.motion.push(()=>{angel.visible=k==='call'||q.turn===1||age>2.6;});
       q.den=true;q.turn=0;
       if(k==='vigil')q.dawnLight=oval(-4,4,-2,.7,.7,.22,gold);
       for(const a of people)if(a.role==='Daniel')a.x=-2;
     }
     for(let j=0;j<12;j++)if(k!=='rescue'||j!==7)box(-9.15+j*1.66,2.62,-.4,1.63,.48,3.3,j%2?0xb99878:0xc8a473);
     if(k==='vigil'){prop.position.set(4,2.86,-1);goal=0;}
     if(k==='call')prop.visible=false;
     if(k==='slide'||k==='call'||k==='vigil'){
       const crown=group(0,0,0);
       post(0,0,0,.39,.18,gold,crown);
       for(let j=0;j<7;j++)post(.32*Math.cos(j*.898),.13,.32*Math.sin(j*.898),.066,.18,gold,crown);
       q.crown=crown;
     }
     if(k!=='rescue'){q.floor=2.86;goal=0;prop.position.y=q.floor;focus.position.set(goal,q.floor,0);}
     if(k==='vigil'){goal=4;focus.position.x=goal;}
     if(k==='rescue'){
       q.den=true;q.turn=0;goal=2.47;focus.position.x=goal;prop.visible=false;
       q.lift=box(goal,.03,0,1.55,.16,2,wood);
       q.ropes=[-1,1].map(d=>post(goal+d*.7,2.4,-.33,.046,4.8,gold));
       box(goal,4.84,-.33,2,.16,.2,wood);
       q.hauler=person('liftHelper',-.5,2.86,0,0x297772);
       for(const [i,a] of people.entries())a.x=i?-i*1.7:-2.5;
     }
   }
   if(k==='dream'){
     for(let i=0;i<15;i++)box(-3+i*.68,i*.42,-2,1.02,.22,2,0xffdf87);
     for(let i=0;i<4;i++){
       const angel=person('dream'+i,0,0,-2,white,false,.82);
       q.motion.push(t=>{const u=(t*.13+i*.25)%1,v=i%2?u:1-u;angel.position.set(-3+v*9.4,v*5.88,-2+i%2);});
     }
   }
   if(['slide','raise','basin','pass'].includes(k)){
     goal=-5;prop.position.x=goal;focus.position.x=goal;
     if(k==='basin'||k==='pass'){
       for(let i=0;i<5;i++)draw('table',-7+i*2.65,0,-2.2);
       person('teacher',5,0,-1.4,white);
       if(k==='pass')draw('bowl',4,.05,-.65).scale.set(.77,.44,.77);
     }
   }
   if(k==='doors'){
     q.shutters=[-1,1].map(d=>box(goal+d*.53,1.3,.22,1,2.4,.12,0x704326));
   }
   if(k==='inspect')prop.position.set(5,.12,-1);
   if(line.place==='sea'&&['6-4','6-6'].includes(id)){
     q.sail=true;prop.visible=false;focus.visible=false;
     const storm=id==='6-6';
     if(storm){scene.background=new T.Color(0x233e63);scene.fog.color.copy(scene.background);sun.intensity=.59;}
     box(0,.12,.1,36,.27,13,storm?0x205375:0x337da4);
     q.waves=[];
     for(let i=-9;i<=9;i++){
       const wave=oval(i*1.74,.13,2.25,1.3,.38,.97,i%2?0x389bbe:0x53aecb);
       q.waves.push(wave);
     }
     function skiff(x,z){
       const hull=group(x,.67,z);
       for(let i=0;i<4;i++)box(0,.16*i,0,5.7+i*.52,.168,1.95,i%2?0x7f4226:0xa76637,hull);
       for(let d of [-1,1])box(d*3.3,.51,0,.24,1.4,2,wood,hull).rotation.z=-d*.99;
       box(0,.68,0,7.6,.13,2.02,0xe3ac59,hull);
       post(-1.88,2.31,-.71,.079,3.8,wood,hull);
       for(let i=0;i<22;i++){
         const u=i/22;
         box(-1.8+u*1.67,2.9-u*.8,-.73+.28*Math.sin(u*Math.PI),.088,1.76-u*1.55,.07,i===2||i===3?0xb9533d:white,hull);
       }
       box(-1.02,2.01,-.73,1.9,.075,.09,wood,hull);
       const paddle=box(1,.5,1.12,.14,2.8,.14,0xf1c27c,hull);
       q.motion.push(t=>paddle.rotation.z=.69*Math.sin(4*t));
       return hull;
     }
     q.hull=skiff(-3,0);
     if(!storm){
       const master=person('lakeTeacher',-2.55,.76,.16,white,false,.96);
       master.rotation.y=1;q.hull.add(master);
     }
     if(!storm&&['trim','beckon'].includes(k)){
       q.hull.position.x=-4.15;q.partner=skiff(7,-1.8);
       for(const [i,name] of ['James','John'].entries()){
         if(!people.some(a=>a.role===name))q.partner.add(person('partner'+name,i*1.4-.7,.76,0,i?0x476a32:0x9e3a46));
       }
     }
     if(!storm&&['castNet','haul','beckon','trim'].includes(k)){
       q.net=group(.1,.25,1.2);
       for(let i=-5;i<=5;i++){box(.32*i,.1,0,.04,1.82,.06,white,q.net);box(0,.16*i,0,3.2,.04,.06,white,q.net);}
       q.catch=group(0,0,0,q.net);
       for(let j=0;j<9;j++){
         const x=j%3-.95,y=.45*(Math.floor(j/3)-1);
         oval(x,y,.13,.39,.17,.14,j%2?0x8adee2:0xffc053,q.catch);
         oval(x-.38,y,.12,.132,.2,.07,0x37a4c4,q.catch);
         oval(x+.22,y+.045,.257,.037,.037,.026,black,q.catch);
       }
       q.catch.visible=k==='beckon';
       if(k==='trim')q.net.visible=false;
       if(q.partner){
         q.loads=[q.hull,q.partner].map((boat,i)=>{
           const bin=group(i?-1.6:1.6,.82,.68,boat);
           for(let j=0;j<5;j++){
             const fish=group((j%3-1)*.65,Math.floor(j/3)*.28,0,bin);
             oval(0,0,0,.32,.15,.14,j%2?0x8adee2:0xffc053,fish);
             oval(-.32,0,0,.1,.15,.06,0x37a4c4,fish);
             oval(.18,.04,.13,.035,.035,.03,black,fish);
             fish.visible=k==='trim';
           }
           return bin;
         });
         q.pulls=[0,0];
       }
     }
     if(storm&&['watch','reach','calm'].includes(k)){
       q.turn=0;
       q.teacher=person('water',8,.45,0,white);
       q.teacher.rotation.y=-1.2;
       if(k==='watch'){
         q.sight=group(1,1.65,1.36);
         for(const d of [-1,1]){
           box(d*.74,0,0,.07,1.94,.09,gold,q.sight);
           for(const y of [-1,1])box(d*.58,y,0,.39,.07,.09,gold,q.sight);
         }
       }
       if(k==='reach'){
         q.teacher.position.x=5;
         q.splash=[-1,1].map(()=>mesh('lakeRipple',()=>new T.TorusGeometry(.5,.038,6,24),0xa2dcef,0,.45,.25));
         for(const ring of q.splash){ring.rotation.x=Math.PI/2;ring.visible=false;}
       }
     }
   }
 }
 function beatTick(dt,inputs,any,pressJump,incoming,tap,hop){
   const q=set,k=kind;
   q.delta=dt;q.motion.forEach(f=>f(S.gentleMotion?0:age));
   const right=inputs.some(i=>i?.mx>.28)||pointer>0;
   const left=inputs.some(i=>i?.mx<-.28)||pointer<0;
   const end=()=>{if(success)return;success=.01;focus.visible=false;setHint(line.action+(quietKinds.has(kind)||S.level.solemn?'':q.notes===3?' ✓ · ♪ Team tune!':' ✓'));if(!quietKinds.has(kind)&&!S.level.solemn)Audio.sfx('page');};
   const pct=()=>Math.round(Math.min(1,q.meter)*100)+'%';
   const pulse=()=>{if(!S.gentleMotion)api.bell?.(2);};
   function pose(a,x,y,dir,stride=0){
     a.m.position.set(x,y,a.m.position.z);a.m.rotation.y=dir;
     a.shadow.position.set(x,y+.04,a.m.position.z);a.band.position.set(x,y+2.31,a.m.position.z);
     if(q.crown&&a.role==='Darius')q.crown.position.set(x,y+1.7,a.m.position.z);
     api.posePerson(a.m,{dt,stride});
   }
   if(q.flight){
     const noah=people[0],pad=inputs[noah.p.slot],flap=pressJump||pad?.act||pad?.jumpP;
     const team=people.slice(1).filter(a=>available(a.p));
     const help=team.some(a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP);
     const say=text=>{$('div').textContent=text;if(Speech.on())Speech.say(text,'Narrator');};
     const dove=q.dove;
     const elapsed=age-(q.sent||0);
     const key=a=>coarse?.matches&&!a.p.device?.startsWith('gp')?'Action':actionName(a.p.device);
     const raise=a=>{for(const arm of a.arms)arm.rotation.x=-1.36;};
     for(const a of people){
       pose(a,a.x,0,1.12);
       if((a===noah&&q.turn===0)||inputs[a.p.slot]?.act)raise(a);
     }
     if(!q.turn){
       setHint(tap+' · '+line.action);
       if(any){
         q.turn=1;q.sent=age;focus.visible=false;
         if(q.window){q.raven.visible=true;say('The raven flew back and forth until the water dried up.');}
         else{
           q.vy=1.8;
           q.gates.forEach(g=>g.ring.visible=g.note.visible=true);
           say('In our game, fly through the optional music rings. Tap to flap. Let go to glide down.');
         }
       }
     }else if(q.window){
       q.shutter.position.x=-5.65-2*Math.min(1,elapsed*1.7);
       const t=Math.max(0,elapsed-.5);
       if(t<2.8){
         q.raven.position.set(-4+Math.min(6,t*6)-Math.max(0,t-1)*3+Math.max(0,t-1.9)*12,1.8+Math.min(1,t*2)*1.5,1);
         q.raven.rotation.y=t>1&&t<1.9?Math.PI:0;
         setHint('Watch the raven');
       }else if(q.turn===1){
         q.raven.visible=false;dove.visible=true;
         q.turn=2;say('Noah sent a dove. There was nowhere for her to land.');
       }else{
         const u=Math.min(1,(t-2.8)/3.3);
         dove.position.set(-4+10*Math.sin(u*Math.PI),1.8+1.42*Math.sin(u*Math.PI),1);
         dove.rotation.y=u>.5?Math.PI:0;
         setHint(tap+' · Reach out as Noah');
         if(u===1&&any){
           raise(noah);end();setHint('Noah reached out and brought her inside.');
         }
       }
     }else if(q.turn===1){
       if(flap)q.vy=3.9;
       if(help)q.assist=age+.85;
       const boost=age<q.assist;
       const x=-4+elapsed*3.05;
       dove.position.x=x;
       q.vy=Math.max(-2.4,q.vy-dt*7.2);
       dove.position.y=Math.max(1.55,Math.min(4.36,dove.position.y+dt*q.vy));
       for(const gate of q.gates){
         gate.ring.scale.setScalar(boost?1.38:1);
         if(x<gate.x||!gate.ring.visible)continue;
         if(Math.abs(dove.position.y-gate.y)<(boost?1.15:.82)){
           api.bell?.(q.notes);q.notes++;gate.note.position.y+=.58;
         }else gate.note.visible=false;
         gate.ring.visible=false;
       }
       setHint('♪ '+q.notes+'/3 · Noah '+key(noah)+' flap'+(team.length?' · '+(team.length===1?'P'+(team[0].p.slot+1)+' '+key(team[0]):'Family '+tap)+' widen rings':''));
       if(x>=8){
         q.turn=2;q.home=age;q.high=dove.position.y;
         q.gates.forEach(g=>g.note.visible=false);
         if(!q.last){
           dove.rotation.y=Math.PI;q.leaf.visible=true;
           scene.background.setHex(0xf9b780);scene.fog.color.copy(scene.background);
           say('That evening the dove came back with a fresh olive leaf. Noah knew the water had gone down.');
         }else say('The dove did not return. Noah waited for God to tell him to leave.');
       }
     }else{
       const u=Math.min(1,(age-q.home)/2.25);
       dove.position.set(8+(q.last?7:-12)*u,q.high+(q.last?5:1.8-q.high)*u,1);
       setHint(q.last?'She stayed away.':'A fresh olive leaf!');
       if(u===1){
         end();setHint((q.last?'Wait for God’s command':'The water had gone down')+' · ♪ '+q.notes+'/3');
       }
     }
     return true;
   }
   if(q.windowCase){
     const lead=people[0],king=q.king;
     const tell=text=>{$('div').textContent=text;if(Speech.on())read();};
     const move=(a,min,max,assist=false)=>{
       const dx=pointer||inputs[a.p.slot]?.mx||(assist?incoming:0);
       a.x=Math.max(min,Math.min(max,a.x+dx*6*dt));
       pose(a,a.x,0,dx<0?-1.2:1.2,Math.abs(dx));
     };
     for(const a of people.slice(2))pose(a,a.x,0,.45);
     if(q.turn===0){
       move(lead,.5,6,true);
       if(people.length>1)move(king,-7.5,-1.9);else pose(king,king.x,0,1.2);
       setHint(Math.abs(lead.x-goal)>1.1?'→ Daniel · Go to the open window':tap+' · Kneel and give thanks');
       if(Math.abs(lead.x-goal)<=1.1&&any){q.turn=1;q.at=age;focus.visible=false;}
     }else if(q.turn===1){
       const t=age-q.at,n=Math.min(3,1+Math.floor(t/1.15));
       const bow=S.gentleMotion?1:Math.min(1,(t%1.15)*4,(1.15-t%1.15)*4);
       pose(lead,lead.x,-.28*bow,.95);
       lead.m.userData.storyActor.body.rotation.x=.53*bow;
       q.lamps[n-1].visible=true;
       setHint('Daniel gave thanks · '+n+' / 3');
       if(people.length>1)move(king,-7.5,-1.9);
       for(const [i,m] of q.watchers.entries())m.position.x=7+1.25*i-Math.min(1,t)*.6;
       if(t>=3.45){
         lead.m.userData.storyActor.body.rotation.x=0;pose(lead,lead.x,0,.95);
         if(people.length===1){king.p=lead.p;people[0]=king;}
         else [people[0],people[1]]=[king,lead];
         syncSeats();castLabel();
         $('strong').textContent=$('strong').textContent.replace('Daniel','Darius');
         q.turn=2;q.at=age;goal=-2.3;focus.position.x=goal;focus.visible=true;
         tell('The officials caught Daniel praying. They hurried to accuse him before Darius.');
       }
     }else{
       const t=age-q.at;
       if(q.turn===2){
         for(const [i,m] of q.watchers.entries())m.position.x=6.4+1.25*i-7.15*Math.min(1,t/1.4);
       }
       move(king,-8,-1.55,true);
       const near=Math.abs(king.x-goal)<1.05;
       const task=q.turn===2?'Hear the charge':q.turn===3?'Check the decree':'Go to the den';
       setHint((near?tap:king.x<goal?'→':'←')+' · Darius · '+task);
       if(near&&any&&t>1.4){
         if(q.turn===4){leadSlot=king.p.slot;end();setHint('Darius could not save Daniel');return true;}
         q.turn++;q.at=age;goal=q.turn===3?-7.4:-2.3;focus.position.x=goal;
         if(q.turn===3)tell('Official: Daniel still prays three times a day. You signed the law, O king!');
         else{
           scene.background.setHex(0xf4a06c);scene.fog.color.copy(scene.background);
           sun.intensity=.68;
           tell('Darius tried until sunset to save Daniel. The law could not be changed. The king ordered Daniel thrown into the den.');
         }
       }
     }
     return true;
   }
   if(q.dawn){
     // The morning conversation belongs to the two speakers. A solo player
     // reads both parts, and a quiet controller can never block the reply.
     const boy=people[0],priest=people[1];
     const turn=q.words[q.turn],speaker=turn?.[0]==='Eli'?(priest||boy):boy;
     for(const a of people){
       const dx=(a===boy?pointer:0)||inputs[a.p.slot]?.mx||0;
       if(a===boy)a.x=Math.max(-8,Math.min(4.65,a.x+dx*dt*6));
       if(a===priest)a.x=Math.max(5.6,Math.min(7,a.x+dx*dt*5));
       if(a!==boy&&a!==priest)a.x=Math.max(-9,Math.min(2,a.x+dx*dt*5));
       pose(a,a.x,0,a===priest?-1.2:1.2,Math.abs(dx));
     }
     if(priest){goal=priest.x-1.55;focus.position.x=goal;}
     const elder=priest?.m||q.elder;
     elder.rotation.y=-1.2;
     for(const m of [elder,boy.m])api.posePerson(m,{dt,talking:q.voice===m&&age<q.cue+.6,
       headPitch:m===boy&&q.turn<4?.23:0,expression:m===boy&&q.turn<4?'worry':'listen'});
     if(!turn){
       setHint(tap+' · Continue');
       if(age>=q.cue&&any)end();
       return true;
     }
     if(q.turn===1&&Math.abs(boy.x-goal)>1.6){
       if(age>q.cue+4&&any)boy.x=goal;
       setHint('P'+(boy.p.slot+1)+' Samuel · → Walk over to Eli'+(age>q.cue+4?' · '+tap+' to come closer':''));

       return true;
     }
     const fallback=age>=q.cue+1.5;
     const label=priest&&!fallback?'P'+(speaker.p.slot+1)+' '+turn[0]:turn[0];
     setHint(label+' · '+tap+' · '+turn[2]);
     const input=inputs[speaker.p.slot];
     if(age<q.cue||!(pressJump||input?.act||input?.jumpP||fallback&&any))return true;
     q.voice=turn[0]==='Eli'?elder:boy.m;
     q.turn++;q.cue=age+(turn[1].length>70?2.3:1);
     $('div').textContent=turn[0]+' · '+turn[1];
     if(Speech.on())Speech.say(turn[1],turn[0]);
     return true;
   }
   if(k==='campCall'){
     const say=(text,voice)=>{
       q.cue=age;$('div').textContent=voice?voice+': '+text:text;
       if(Speech.on())Speech.say(text,voice);
     };
     const radius=2.55;
     let report;
     for(const a of people){
       const input=inputs[a.p.slot],dx=(a===people[0]&&pointer)||input?.mx||0;
       a.x=Math.max(-8,Math.min(4.7,a.x+dx*dt*6));
       pose(a,a.x,0,dx<0?-1.1:1.1,Math.abs(dx));
       if(!available(a.p))continue;
       const ring=q.calls[a.p.slot],pressed=input?.act||input?.jumpP||pressJump&&a===people[0];
       if(!q.turn&&pressed&&a.x>=3.24)report=a;
       if(q.turn===2&&pressed&&age-q.cue>.4){
         ring.position.x=a.x;ring.visible=true;ring.callAt=age;
         q.camp.forEach((home,i)=>{
           if(home.heard||Math.abs(a.x-home.x)>radius)return;
           home.heard=age;home.flag.visible=true;api.bell?.(i);
         });
       }
     }
     for(const ring of q.calls){
       if(ring.visible){
         const t=Math.min(1,(age-ring.callAt)/.42);
         ring.scale.setScalar(S.gentleMotion?radius:.4+(radius-.4)*t);
         ring.visible=t<1;
       }
     }
     for(const h of q.camp){
       if(!h.heard)continue;
       const t=S.gentleMotion?1:Math.min(1,(age-h.heard)*2);
       h.bundle.position.set(h.x+t*.91,.65-.56*t,-.6);
       api.posePerson(h.giver,{dt,cheer:t===1});
     }
     if(!q.turn){
       setHint('→ Meet Moses · '+tap+' to tell him');
       if(report){
         q.turn=1;focus.visible=false;setHint('Listen to Moses');
         say('The people are bringing much more than we need for the work!',report.role);
       }
     }else if(q.turn===1){
       if(age-q.cue>1.65){
         q.turn=2;focus.visible=true;
         say('Tell everyone in the camp to stop making gifts for the sanctuary.','Moses');
       }
     }else if(q.turn===2){
       api.posePerson(q.moses,{dt,talking:age-q.cue<1.8});
       const pending=q.camp.filter(h=>!h.heard);
       if(pending.length){
         goal=pending[0].x;focus.position.x=goal;
         setHint(tap+' · Call near tents · '+(3-pending.length)+'/3 · Try two at once!');
       }else{
         focus.visible=false;setHint('All three tents heard!');
         if(age-q.cue>2.2){
           q.turn=3;say('The people stopped bringing gifts. There was enough for all the work, with some left over.');
         }
       }
     }else{
       setHint(tap+' · Back to the building site');
       if(age-q.cue>1.4&&any)end();
     }
     return true;
   }
   if(k==='darkDays'){
     for(const a of people){
       const input=inputs[a.p.slot],dx=(a===people[0]&&pointer)||input?.mx||0;
       a.x=Math.max(-9,Math.min(8,a.x+dt*5*dx));
       if(!a.h&&(input?.act||input?.jumpP||a===people[0]&&pressJump))a.v=7;
       a.v-=dt*20;a.h=Math.max(0,a.h+a.v*dt);
       pose(a,a.x,a.h,dx<0?-1:1,Math.abs(dx));
     }
     const front=Math.max(...people.filter(a=>available(a.p)).map(a=>a.x));
     q.homes.forEach((h,i)=>{
       if(front>=h.x-.5)q.turn=Math.max(q.turn,i+1);
       api.posePerson(h.face,{dt,cheer:h.hit,headPitch:h.hit?-.18:0});
       if(!h.hit&&people.some(a=>available(a.p)&&Math.abs(a.x-h.x)<.86&&a.h>.66)){
         h.hit=true;q.echoes++;api.bell?.(i);h.lamp.scale.setScalar(1.4);
       }
     });
     setHint('→ Home · '+hop+' near lamps for music · '+q.echoes+'/3');
     if(q.home||front>6.4){
       if(!q.home){
         q.home=age;
         $('div').textContent='For three days the Egyptians could not see each other or get up. All the Israelites had light in their homes.';
         if(Speech.on())Speech.say($('div').textContent);
       }
       setHint(tap+' · Hear Pharaoh’s offer');
       if(any&&age-q.home>1.5)end();
     }
     return true;
   }
   if(k==='lastAudience'){
     const lead=people[0],cue=(name,text)=>{
       $('div').textContent=name?name+': '+text:text;
       if(Speech.on())Speech.say(text,name);
       q.cue=age;
     };
     for(const a of people){
       const input=inputs[a.p.slot],dx=(a===lead&&pointer)||input?.mx||0;
       const moving=q.turn===0||q.turn===1||a!==lead;
       if(moving)a.x=Math.max(-8,Math.min(4,a.x+dx*dt*5.8));
       pose(a,a.x,0,q.turn===1&&dx<0?-1.2:1.2,moving?Math.abs(dx):0);
     }
     if(!q.turn){
       setHint('Moses · → Meet Pharaoh');
       if(lead.x>2.9){
         q.turn=1;goal=-3;focus.position.x=goal;
         cue('Pharaoh','Go worship the LORD. Take your children, but leave your flocks and herds behind.');
       }
     }else if(q.turn===1){
       api.posePerson(q.ruler,{dt,talking:age-q.cue<2});
       const byFlock=lead.x<-2.35;
       setHint(byFlock?('Moses · '+actionName(lead.p.device)+' · Answer Pharaoh'):'← Go back for the animals');
       if(byFlock&&age-q.cue>1.6&&(pressJump||inputs[lead.p.slot]?.act||inputs[lead.p.slot]?.jumpP)){
         q.turn=2;focus.visible=false;
         cue('Moses','Our livestock must go too. Not a hoof can stay behind! We need them to worship the LORD.');
       }
     }else if(q.turn===2){
       const helper=people.slice(1).find(a=>available(a.p)&&a.x>1);
       const partner=helper&&age-q.cue<3;
       const input=partner&&inputs[helper.p.slot];
       setHint((partner?'P'+(helper.p.slot+1)+' · '+actionName(helper.p.device):tap)+' · Hear his reply');
       if(age-q.cue>1.5&&(pressJump||(partner?input?.act||input?.jumpP:any))){
         q.turn=3;cue('Pharaoh','Get away from me! If you see my face again, you will die.');
       }
     }else{
       const t=S.gentleMotion?1:Math.min(1,(age-q.cue)*1.6);
       q.doors.forEach((m,i)=>m.position.x=(i?1:-1)*(1.54-t));
       if(q.turn===3&&age-q.cue>2.25){
         q.turn=4;cue('Moses','As you say. I will never see your face again.');
       }
       setHint(q.turn===3?'Pharaoh refused again':tap+' · Return to Goshen');
       if(q.turn===4&&age-q.cue>1.4&&any)end();
     }
     return true;
   }
   if(k==='locustPlea'){
     const moses=people[0],returning=q.turn===2;
     const cue=(text,voice)=>{
       q.cue=age;$('div').textContent=voice?voice+': '+text:text;
       if(Speech.on())Speech.say(text,voice);
     };
     if(q.brother){
       q.brother.visible=!people.some(a=>a.role==='Aaron');
       q.brother.position.x=moses.x+(q.turn>=2?1.4:-1.4);
       q.brother.rotation.y=q.turn>=2?-1:1;
     }
     for(const a of people){
       const input=inputs[a.p.slot],dx=(a===moses&&pointer)||input?.mx||0;
       const move=!q.turn||returning;
       if(returning&&!a.h&&(input?.jumpP||input?.act||pressJump&&a===moses))a.v=6.6;
       a.v-=dt*26;a.h=Math.max(0,a.h+a.v*dt);
       if(!a.h)a.v=0;
       if(move)a.x=Math.max(-8,Math.min(a===moses?4.3:3,a.x+dx*dt*(a.slow>age?2.4:6)));
       pose(a,a.x,a.h,q.turn>=2?-1.25:1.25,move?Math.abs(dx):0);
     }
     if(q.turn===0){
       setHint('Moses · → Hurry to Pharaoh');
       if(moses.x>=3.42){
         q.turn=1;focus.visible=false;
         cue('I have sinned against the LORD your God and against you. Pray to him to take this death away from me!','Pharaoh');
       }
     }else if(q.turn===1){
       api.posePerson(q.pharaoh,{dt,talking:age-q.cue<2,expression:'worry'});
       const aaron=people.find(a=>a.role==='Aaron'&&available(a.p));
       const partner=aaron&&age-q.cue<3;
       const input=aaron&&inputs[aaron.p.slot];
       setHint((partner?'Aaron · '+actionName(aaron.p.device):tap)+' · Leave the palace');
       if(age-q.cue>1.25&&(pressJump||(partner?input?.act||input?.jumpP:any))){
         q.turn=2;goal=-7;focus.visible=true;focus.position.x=goal;
         for(const wave of q.waves)wave.flock.visible=true;
         cue('Moses went out from Pharaoh. In our game, anyone can jump each swarm for the team.');
       }
     }else if(returning){
       for(const wave of q.waves){
         if(wave.done)continue;
         const near=people.filter(a=>available(a.p)&&Math.abs(a.x-wave.x)<.42);
         if(near.some(a=>a.h>.54)){
           wave.done=true;wave.flock.visible=false;
           wave.pip.material=paints.get(gold);api.bell?.(q.leaps++);
         }else if(moses.x<wave.x-.42){
           wave.done=true;wave.flock.visible=false;moses.slow=age+.42;
         }
       }
       setHint('← Run · '+hop+' jump · Team '+q.leaps+'/3');
       if(moses.x<-6.43){
         q.turn=3;focus.visible=false;
         cue('Moses prayed. The LORD sent a powerful west wind that swept every locust into the Red Sea.');
       }
     }else if(q.turn===3){
       api.posePerson(moses.m,{dt,headPitch:.44});
       setHint('Team jumps '+q.leaps+'/3 · Watch the wind');
       if(age-q.cue>2.6){
         q.turn=4;q.pharaoh.rotation.y=1.65;
         cue('But the LORD hardened Pharaoh’s heart. He would not let Israel go.');
       }
     }else{
       setHint(tap+' · Continue');if(age-q.cue>1&&any)end();
     }
     return true;
   }
   if(q.den){
     const lead=people[0],second=people.find(a=>a.role==='Daniel'&&available(a.p));
     const say=(name,text)=>{
       $('div').textContent=name+': '+text;
       if(Speech.on())Speech.say(text,name);
     };
     const pressed=a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP;
     const label=a=>'P'+(a.p.slot+1)+' · '+actionName(a.p.device);
     if(q.waitingDaniel)q.waitingDaniel.visible=!people.some(a=>a.role==='Daniel');
     if(q.hauler)q.hauler.visible=!people.slice(1).some(a=>available(a.p));
     for(const a of people){
       const below=a.role==='Daniel',dx=(a===lead&&pointer)||inputs[a.p.slot]?.mx||0;
       const low=below?-2.9:-8,high=below?(q.lift?goal:0):q.lift?1:8;
       a.x=Math.max(low,Math.min(high,a.x+dx*dt*5.8));
       if(q.lift&&below&&q.turn)a.x=goal;
       pose(a,a.x,below?(q.lift?q.lift.position.y+.08:0):2.86,dx<0?-1:1,Math.abs(dx));
     }
     if(q.lift){
       if(!q.turn){
         if(lead.x<goal-.55){setHint('Daniel · → Step onto the wooden lift');return true;}
         setHint(label(lead)+' · Signal the king’s men');
         if(pressed(lead)||pressJump){q.turn=1;q.cue=age;focus.visible=false;}
         return true;
       }
       // One continuous haul. Extra hands speed it up, never gate it.
       const crew=people.slice(1).filter(a=>available(a.p));
       const pulling=crew.filter(a=>inputs[a.p.slot]?.mx<-.3||pressed(a));
       if(pulling.length)q.pullUntil=age+.55;
       const assisted=q.pullUntil>age;
       q.meter=Math.min(1,q.meter+dt*(assisted?.8:crew.length?.31:.48));
       const y=.03+2.75*q.meter;
       q.lift.position.y=y;
       for(const r of q.ropes){r.position.y=(4.8+y)/2;r.scale.y=4.8-y;}
       pose(lead,goal,y+.08,-1);
       setHint(crew.length?'Attendants · Hold ← to pull together · '+pct():'The king’s men lift Daniel · '+pct());
       if(q.meter===1){
         if(!q.raised){q.raised=age;say('Daniel 6:23','The king was overjoyed! They found no wound on Daniel, because he trusted his God.');}
         if(q.turn===1){
           setHint(tap+' · What did Darius order?');
           if(any&&age-q.raised>1.4){
             q.turn=2;q.cue=age;
             $('div').textContent=line.closing;
             if(Speech.on())Speech.say($('div').textContent);
           }
         }else{
           setHint(tap+' · Continue');if(any&&age-q.cue>2)end();
         }
       }
       return true;
     }
     if(k==='vigil'){
       q.dawnLight.visible=q.turn===1;
       if(Math.abs(lead.x-goal)>1.1){setHint(q.turn?'Darius · ← Hurry to the first light':'Darius · → Try to sleep');return true;}
       setHint(label(lead)+(q.turn?' · Run to the den':' · Try to rest'));
       if(pressed(lead)||pressJump){
         if(q.turn)end();
         else{
           q.turn=1;goal=-4;focus.position.x=goal;
           say('That night','Sleep would not come. In the den, God sent his angel and shut the lions’ mouths.');
         }
       }
       return true;
     }
     if(!q.turn){
       if(Math.abs(lead.x)>1.25){setHint('Darius · Move to the center above Daniel');return true;}
       setHint(label(lead)+' · Call down to Daniel');
       if(pressed(lead)||pressJump){
         q.turn=1;q.cue=age;focus.position.set(-.85,0,0);
         say('Darius','Daniel, servant of the living God! Has your God been able to save you from the lions?');
       }
     }else if(q.turn===1){
       const free=!second||age-q.cue>3;
       setHint((free?tap:label(second))+' · Answer as Daniel');
       if(age-q.cue>1.2&&(pressJump||(free?any:pressed(second)))){
         q.turn=2;q.cue=age;focus.visible=false;
         say('Daniel','O king, live forever! My God sent his angel and shut the lions’ mouths. I was innocent before him. I did you no wrong.');
       }
     }else{
       setHint(tap+' · See Daniel lifted out');
       if(age-q.cue>2&&any)end();
     }
     return true;
   }
   if(q.actions){encounterTick(q,dt,inputs,pressJump,pose,tap,end);return true;}
   if(q.sail){
     const storm=S.level.id==='6-6',strength=k==='calm'?Math.max(0,1-age/4):1;
     const wave=S.gentleMotion?0:Math.sin(2.5*age)*strength;
     const h=q.hull;
     const speak=(name,text)=>{
       $('div').textContent=name+': '+text;
       if(Speech.on())Speech.say(text,name);
     };
     if(k==='oars')h.position.x=-7+Math.min(1,q.meter)*11;
     h.position.y=.87+wave*(storm?.46:.16);
     h.rotation.z=wave*(storm?.145:.048)+(k==='castNet'?q.meter*.11:0);
     if(q.loads){
       h.position.y-=k==='trim'?.35:.35*q.pulls[0];
       q.partner.position.y=.87-.12*wave-(k==='trim'?.35:.35*q.pulls[1]);
     }
     if(k==='trim'&&(storm||phase===2)&&!S.gentleMotion){
       const dir=Math.sin(age*1.65)>0?-1:1;
       h.rotation.z=dir*((dir===1?right:left)?.05:.23)*strength;
     }
     q.waves.forEach((m,i)=>m.position.y=.14+(S.gentleMotion?0:Math.sin(2.5*age+i*.61)*.17*strength));
     people.forEach((a,i)=>{
       if(q.partner&&(a.role==='James'||a.role==='John')){
         pose(a,q.partner.position.x+(a.role==='James'?-.7:.7),q.partner.position.y+.76,-.8);
         a.m.position.z=a.band.position.z=q.partner.position.z;a.shadow.visible=false;return;
       }
       const x=k==='reach'?2.48-i*1.29:(i-(people.length-1)/2)*1.14;
       pose(a,h.position.x+x,h.position.y+.76+x*h.rotation.z,k==="trim"&&a.role==="Simon Peter"?-1.1:1.1);a.shadow.visible=false;
       if(k==='trim'&&a.role==='Simon Peter'){
         const kneel=phase<2;
         a.m.position.y-=kneel?.37:0;
         a.m.rotation.z=kneel?.52:0;
       }
     });
     if(q.net){q.net.position.y=.46+(k==='haul'?q.meter*1.55:k==='castNet'?(1-q.meter)*1.4+.95*Math.max(0,age-(q.filled||age)):1.08);q.net.position.y=Math.min(2.18,q.net.position.y);}
     if(k==='haul'||k==='castNet'){
       const haul=k==='haul';
       setHint((haul?'← Pull':'→ Lower')+' · '+pct()+' · or tap '+tap);
       q.meter=Math.min(1,q.meter+((haul?left:right)?dt*.46:0)+(any?.14:0));
       if(q.meter>=1){
         if(haul){setHint('Empty. They had fished all night.');q.wait??=age;if(age-q.wait>1.6)end();}
         else{
           q.lowered??=age;
           if(age-q.lowered<1){setHint('Watch the net…');return true;}
           if(!q.filled){q.filled=age;q.catch.visible=true;pulse();$('div').textContent='The catch was so great that the net began to break!';}
           setHint('So many fish! The net is tearing!');
           if(age-q.filled>1.85)end();
         }
       }
     }else if(k==='oars'){
       if(!storm&&!phase){
         setHint(tap+' · Answer Jesus as Simon Peter');
         if(age>.55&&(any||right)){
           phase=1;q.beat=age;
           speak('Simon Peter','Master, we worked all night and caught nothing. But because you say so, I will let down the nets.');
         }
         return true;
       }
       if(any||right&&age-q.beat>.44){q.beat=age;q.meter+=.085+Math.min(3,inputs.filter(i=>i?.mx>.2).length)*.023;}
       setHint('→ Row or tap '+tap+' · '+pct());if(q.meter>=1)end();
     }else if(k==='trim'){
       if(!storm&&phase<2){
         q.partner.position.x=4.15;
         setHint(tap+(phase?' · Listen to Jesus':' · Speak to Jesus as Peter'));
         if(age>(q.replyAt||.5)&&(any||left||right)){
           if(!phase)speak('Simon Peter','Go away from me, Lord. I am a sinful man!');
           else speak('Jesus','Don’t be afraid. From now on you will catch people.');
           phase++;q.replyAt=age+2;
         }
         return true;
       }
       const direction=Math.sin(age*1.65)>0?-1:1;
       const steady=direction===1?right:left;
       if(steady||any||age>10&&incoming)q.meter+=dt*.44+(any?.059:0);

       if(q.partner)q.partner.position.x=4.15+q.meter*1.35;
       setHint('Balance the boat '+(direction>0?'→':'←')+' · '+pct()+' · or tap '+tap);if(q.meter>=1)end();
     }else if(k==='beckon'){
       if(!phase){
         setHint(tap+' · Wave to the partners');if(any&&age>.5){phase=1;pulse();}
       }else if(phase===1){
         setHint('← Bring them alongside · '+pct()+' · or tap '+tap);
         if(left||any)q.meter+=dt*.32+(any?.11:0);
         q.partner.position.x=7-2.85*Math.min(1,q.meter);
         if(q.meter>=1){phase=2;q.meter=0;$('div').textContent='The nets are breaking! Pull the catch into both boats.';}
       }else{
         // Each direction loads one boat. Tapping works both ropes, even with idle siblings.
         const active=[left,right];
         q.pulls.forEach((v,i)=>{
           const load=q.pulls[i]=Math.min(1,v+(active[i]?dt*.47:0)+(any?.105:0));
           q.loads[i].children.forEach((fish,j)=>fish.visible=load>=(j+1)/5);
           if(Math.floor(load*5)>Math.floor(v*5))pulse();
         });
         q.meter=(q.pulls[0]+q.pulls[1])/2;
         q.catch.children.forEach((part,i)=>part.visible=Math.floor(i/3)>=Math.floor(q.meter*9));
         setHint('← Simon '+Math.floor(q.pulls[0]*5)+'/5 · James '+Math.floor(q.pulls[1]*5)+'/5 → · or tap '+tap);
         if(q.meter===1)end();
       }
     }else if(storm){
       const peter=people[0],companions=people.slice(1).filter(a=>available(a.p));
       const pressed=a=>inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP;
       const dtTurn=age-(q.at||0);
       const nextLine=(who,words)=>{q.turn++;q.at=age;speak(who,words);};
       const toward=(v,target,speed)=>v+Math.sign(target-v)*Math.min(Math.abs(target-v),dt*speed);
       if(k==='watch'){
         const teacher=q.teacher,frame=q.sight;
         teacher.position.x=Math.max(5,8-age*.57);
         api.posePerson(teacher,{dt,stride:teacher.position.x>5?1:0,talking:q.turn>0});
         if(!q.turn){
           const target=teacher.position.x;
           // A second lookout can steady the view. Repeated taps work on touch.
           const guide=companions.some(pressed);
           if(any)q.lockUntil=Math.max(q.lockUntil||0,age+(guide?1.85:.52));
           if(age<q.lockUntil)frame.position.x=toward(frame.position.x,target,5);
           else frame.position.x=Math.max(1,Math.min(9,frame.position.x+incoming*dt*5));
           const found=Math.abs(frame.position.x-target)<.94;
           q.meter=Math.min(1,Math.max(0,q.meter+dt*(found?1.6:-.4)));
           setHint(found?'Keep him in sight · '+pct():(frame.position.x<target?'→':'←')+' Look between the waves · '+(companions.length?'Partner ':'')+tap+' steady view');
           if(q.meter===1){
             frame.visible=false;
             nextLine('Jesus','Take courage! It is I. Don’t be afraid.');
           }
         }else{
           setHint(tap+' · Answer as Peter');if(dtTurn>1.65&&any)end();
         }
       }else if(k==='reach'){
         // Peter speaks from the boat. The walk and immediate rescue are
         // one continuous sequence, independent of timing or player input.
         const teacher=q.teacher;
         if(!q.turn){
           setHint(tap+' · Ask Jesus as Peter');
           if(any&&age>.35)nextLine('Peter','Lord, if it is you, tell me to come to you on the water.');
         }else if(q.turn===1){
           setHint('Listen for Jesus');
           if(dtTurn>=2.35)nextLine('Jesus','Come.');
         }else if(q.turn===2){
           setHint('Peter stepped out of the boat.');
           if(dtTurn>=1.15){q.depart=age;nextLine('Narrator','Peter walked on the water toward Jesus. Then he saw the wind and was afraid.');}
         }else{
           const t=age-q.depart,walk=Math.min(1,t/3.2),sink=Math.min(1,Math.max(0,(t-3.2)/.58));
           const rise=Math.min(1,Math.max(0,(t-3.78)/1.1));
           const x=-.52+walk*4.85;
           pose(peter,x,.47+Math.max(0,1-t*2)*(h.position.y+.29+2.48*h.rotation.z)-.71*sink*(1-rise),1.46);
           teacher.position.x=5.04;
           peter.m.position.z=peter.band.position.z=.08;
           const rescue=t>=3.2;
           api.posePerson(peter.m,{dt,stride:walk<1?1:0,expression:rescue&&rise<1?'worry':'wonder',
             grip:rescue?[[0,1.38,.53],[.22,1.33,.49]]:undefined});
           api.posePerson(teacher,{dt,grip:rescue?[[0,.87-sink*(1-rise)*.38,.57],null]:undefined});
           q.splash.forEach((ring,i)=>{
             ring.visible=t>.4&&t<5;
             ring.position.x=x;
             ring.scale.setScalar(S.gentleMotion?1:.42+((t*1.6+i*.5)%1));
           });
           if(q.turn===3&&rescue)nextLine('Peter','Lord, save me!');
           else if(q.turn===4&&t>=4.38)nextLine('Narrator','Jesus immediately reached out and caught him.');
           else if(q.turn===5&&t>=6.4)nextLine('Jesus','You of little faith, why did you doubt?');
           if(q.turn<6)setHint(rescue?'Jesus reached for Peter.':'Watch from the boat');
           else{
             setHint(tap+' · See them come aboard');
             if(dtTurn>1.65&&any)end();
           }
         }
       }else if(k==='calm'){
         q.teacher.position.set(h.position.x+2.63,h.position.y+.74,0);
         const ready=age>=3.85;
         setHint(!ready?'Watch the waves grow still':q.turn?tap+' · Continue':tap+' · Worship with the disciples');
         if(ready&&!q.turn&&any)nextLine('Disciples','Truly you are the Son of God.');
         if(q.turn){
           for(const [i,a] of people.entries()){
             const bow=Math.min(1,Math.max(0,(dtTurn-i*.09)*2.7));
             a.m.position.y-=.13*bow;
             a.m.userData.storyActor.body.rotation.x=.51*bow;
           }
           if(dtTurn>2&&any)end();
         }
       }
     }
     return true;
   }
   if(q.pads.length){
     let lead=-11;
     people.forEach((a,i)=>{
       if(a.landed){pose(a,goal-1.25+i*.8,q.top,0);lead=Math.max(lead,goal);return;}
       const dx=pointer||inputs[a.p.slot]?.mx||0;
       if(a.grounded===undefined){a.grounded=true;a.grace=.12;}
       a.buffer=(inputs[a.p.slot]?.jumpP||inputs[a.p.slot]?.act||pressJump)?.16:Math.max(0,(a.buffer||0)-dt);
       if(a.buffer&&a.grace>0){
         const boost=k!=='pages'&&people.some(b=>b!==a&&Math.abs(b.x-a.x)<2.8&&(b.liftUntil||0)>age);
         a.liftUntil=age+.36;
         if(boost){api.bell(0);q.boostUntil=age+.7;}
         a.v=boost?9.75:8.6;a.buffer=a.grace=0;a.grounded=false;}
       a.x=Math.max(-10,Math.min(goal+1.6,a.x+dx*dt*6.7));
       if(!q.top)for(const x of [0,6,12])if(a.h<.58&&a.x>x-.39&&a.x<x+.38&&dx>0)a.x=x-.39;
       const last=a.h;a.v-=dt*18;a.h+=a.v*dt;
       let floor=0;
       for(const p of q.pads)if(Math.abs(a.x-p.x)<p.w/2+.21&&last>=p.y-.03)floor=Math.max(floor,p.y);
       a.grounded=a.v<=0&&a.h<=floor;
       if(a.grounded){a.h=floor;a.v=0;a.grace=.12;}else a.grace=Math.max(0,a.grace-dt);
       if(!a.rejoined&&a.grounded&&q.notes<3)for(const p of q.pads){
         if(!p.note?.visible||floor!==p.y||Math.abs(a.x-p.x)>p.w/2+.21)continue;
         p.note.visible=false;p.lit.visible=true;
         api.bell?.(q.notes);q.notes++;
         if(q.notes===3)melodies[S.level.id[0]]?.forEach((n,i)=>api.bell?.(n,.24+i*.16));
       }
       if(!a.grounded)a.rejoined=false;
       // The current slows a missed jump. Children can always jump back out.
       if(k==='ford'&&a.grounded&&floor===0&&a.x>-6&&a.x<22&&!S.gentleMotion)
         a.x=Math.max(-6,a.x-dt*1.3);
       const barrier=k==='pages'?6:k==='lookout'?9:goal-3;
       if(q.top){
         for(const p of q.pads){
           const edge=p.x-p.w/2-.17;
           if(a.x>edge&&a.x<edge+Math.max(.45,dt*7)&&a.h<p.y-.04&&dx>0)a.x=edge;
         }
       }else if(a.x>barrier-.39&&a.h<.58&&!a.cleared)a.x=barrier-.39;
       if(a.x>barrier+.04)a.cleared=true;
       pose(a,a.x,a.h,dx<0?-1.32:1.32,Math.abs(dx));a.shadow.position.y=floor+.04;
       lead=Math.max(lead,a.x);
       if(Math.abs(a.x-goal)<1.65&&a.grounded&&a.h>=q.top-.04&&a.cleared){
         a.landed=true;
         q.deadline??=age+(k==='pages'?30:4);
       }
     });
     for(const a of people)if(!a.landed&&a.x<lead-13){
       // Rejoin on a platform behind the leader, never in the air or in the ford.
       const pad=q.pads.reduce((best,p)=>Math.abs(p.x-lead+7)<Math.abs(best.x-lead+7)?p:best);
       a.x=pad.x;a.h=pad.y;a.v=0;a.grace=.12;a.grounded=true;a.buffer=0;
       a.rejoined=true;
       pose(a,a.x,a.h,1.32);a.shadow.position.y=a.h+.04;
     }
     const cameraGoal=Math.max(-3,Math.min(goal-4,lead+3.8));
     const rear=Math.min(...people.map(a=>a.landed?goal-1.25:a.x));
     // Ease the look-ahead back in when the rear player catches up.
     const halfWidth=storyWidth();
     const target=people.length===1?cameraGoal:Math.min(cameraGoal,rear+halfWidth-1);
     q.scroll=q.framed?Math.min(target,q.scroll+dt*8):target;
     q.framed=true;
     if(q.deadline){
       if(age>=q.deadline||people.every(a=>a.landed||!available(a.p)||a.p.bubble?.crew))end();
       else setHint((k==='pages'?'Join your family on the Bible':'Meet up → Auto catch-up')+' · '+Math.ceil(q.deadline-age)+'s');
     }else if(!success)setHint(q.boostUntil>age?'Together! Higher jump':('→ '+line.action+(q.notes==null?'':q.notes===3?' · ♪ Team tune!':' · ♪ '+q.notes+'/3 optional')+' · '+(hop==='Tap'?'Tap Action':hop)+' to jump'+(people.length>1&&k!=='pages'?' · Jump close together for a boost':'')));
     return true;
   }
   if(!q.mode&&!['toEli','echo','third','listenFor','hush','doors','slide','raise','kneel','vigil','rescue','basin','pass','call','inspect','dream'].includes(k))return false;
   for(const a of people){
     const dx=pointer||inputs[a.p.slot]?.mx||0;
     a.x=Math.max(-9,Math.min(9,a.x+dx*5.8*dt));
     pose(a,a.x,q.floor||0,dx<0?-1.2:1.2,Math.abs(dx));
   }
   const near=people.reduce((a,b)=>Math.abs(a.x-goal)<Math.abs(b.x-goal)?a:b);
   if(q.mode){
     const local=['cover','stand','stop','sky'].includes(q.mode);
     storyAction(q,dt,near,any,local?(pointer||inputs[near.p.slot]?.mx||0):incoming,tap,end);return true;}
   if(Math.abs(near.x-goal)>1.65&&!phase){setHint((near.x<goal?'→ ':'← ')+line.action);return true;}
   if(k==='echo'||k==='third'){
     if(!phase){phase=1;goal=6;focus.position.x=goal;api.bell?.(0);}
     setHint('Samuel!  → Run back to Eli');if(Math.abs(near.x-goal)<1.55)end();
   }else if(['hush','listenFor','kneel','vigil','dream','inspect'].includes(k)){
     const still=people.some(a=>Math.abs(a.x-goal)<1.65&&Math.abs(inputs[a.p.slot]?.mx||0)<.25)&&!pointer;
     q.meter=Math.min(1,q.meter+(still?dt/(k==='vigil'||k==='dream'?5:2.1):any?.22:0));
     if(k==='kneel'||k==='inspect')near.m.userData.storyActor&&(near.m.userData.storyActor.body.rotation.x=q.meter*.66);
     setHint(q.meter<1?'Stand still and listen · '+pct():tap+' · '+line.action);
     if(q.meter>=1&&any)end();
   }else if(['slide','basin','pass'].includes(k)){
     if(!phase){setHint(tap+' · '+line.action);if(any){phase=1;goal=4;focus.position.x=goal;
         if(k==='pass'){q.passer=near;q.receiver=people.find(a=>a!==near);}
       }}
     else{
       const receive=q.receiver&&inputs[q.receiver.p.slot]?.act;
       q.meter=Math.min(1,q.meter+Math.max(0,incoming)*dt*.38+(receive?.2:any?.074:0));
       prop.position.set(-5+9*q.meter,(q.floor||0)+(k==='slide'?.15:1.12),.8);
       if(k==='slide')prop.rotation.z=-q.meter*6;
       people.forEach((a,i)=>{
         if(a===q.receiver)pose(a,4.9,0,-1.4);
         else pose(a,prop.position.x-1-i*1.25,q.floor||0,1.4,1);
       });
       setHint('→ '+line.action+' · '+pct()+(q.receiver?' · P'+(q.receiver.p.slot+1)+' can catch with '+tap:''));if(q.meter>=1)end();
     }
   }else if(['raise','doors','rescue'].includes(k)){
     q.meter=Math.min(1,q.meter+(any?.17:0)+Math.abs(incoming)*dt*.3);
     if(k==='raise'){prop.rotation.z=-q.meter*1.57;prop.position.y=q.meter*.83;}
     if(k==='doors')q.shutters.forEach((m,i)=>m.position.x=goal+(i?1:-1)*(.53+q.meter));
     if(k==='rescue')people.forEach((a,i)=>pose(a,2-i*.72,q.meter*3,-1.1));
     setHint(tap+' · '+line.action+' · '+pct());if(q.meter>=1)end();
   }else{
     setHint(tap+' · '+line.action);if(any&&age>.45)end();
   }
   return true;
 }


 const hud=document.createElement('section');hud.id='sq-episode';
 hud.innerHTML=`<style>
 body:has(#sq-episode) :is(#sq-labels,#sq-help,#sq-hud,#sq-verse,#sq-timer,#sq-toasts,#sq-actions,#sq-divider){visibility:hidden}
 #sq-episode{position:fixed;inset:0;z-index:28;pointer-events:none;text-align:center;color:#fff8e4;font:600 clamp(14px,2.1vh,22px)/1.32 system-ui}
 #sq-episode header,#sq-episode footer{margin:auto;position:absolute;left:0;right:0;width:fit-content;max-width:min(90vw,720px);background:#172539f5;border:2px solid #daa74b;border-radius:18px;padding:.55em 1.1em;box-shadow:0 4px 16px #10142755}
 #sq-episode header{top:2%}#sq-episode footer{bottom:6%}#sq-episode strong{color:#ffdc84;display:block}
 #sq-episode small{color:#ffe0a6}#sq-episode button{pointer-events:auto;font:inherit;color:#19233b;background:#ffdb8b;border:0;border-radius:13px;margin:.35em .24em 0;padding:.25em .65em;touch-action:manipulation}
 @media(pointer:coarse),(max-width:700px){#sq-episode footer{max-width:49vw;bottom:2%}#sq-episode{font-size:14px}}
 @media(max-height:500px){#sq-episode{font-size:12px}#sq-episode header{padding:.3em;top:0}#sq-episode footer{padding:.25em}}
 body:has(#sq-episode) #sq-touch :is(.run,.trick,.recenter,.look,.cheer,.mode,.act,.jump){display:none!important}
 body:has(#sq-episode.solo) #sq-touch .swap{display:none!important}
 @media(pointer:coarse){
   #sq-episode footer{max-width:calc(100vw - 32px);bottom:max(1.2%,env(safe-area-inset-bottom))}
   #sq-episode header{max-width:calc(100vw - 136px)}
   #sq-episode button{min-height:44px;min-width:46px;margin:.22em .16em 0;font-size:14px}
   #sq-episode button:nth-of-type(3){background:#acf0ad}
   #sq-episode footer b{display:block;max-width:min(600px,78vw)}
   #sq-episode footer br{display:none}
 }
 </style><header><strong></strong><div aria-live="polite"></div><small></small></header><footer><b></b><br><button aria-label="Move left">◀</button><button aria-label="Move right">▶</button><button>Action</button><button aria-label="Read to me">♪ Read</button></footer>`;
 document.body.appendChild(hud);
 const $=s=>hud.querySelector(s),buttons=hud.querySelectorAll('button');
 let pointer=0,press=false,answer='',phase=0,runner=0,special,focus,shift=0;
 buttons.forEach((b,i)=>{
   if(i<2){b.onpointerdown=e=>{pointer=i?1:-1;b.setPointerCapture(e.pointerId);};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>pointer=0;}
   else b.onclick=()=>{if(i===2)press=true;else read();};
 });
 function read(){
   const speaker=$('div').textContent.match(/^(Narrator|Disciples|Stephen|Bezalel|Aholiab|Weaver|Craft worker|Darius|Daniel|Isaac|Abraham|Samaritan|Philip|Official|Family|Servant|Rebekah|Saul|Ananias|Peter|Rhoda|Believers|Angel|Joshua|Israelites|Eliab|David|Jesus|Simon Peter|Paul|Jailer|Mary|Paul and Silas|Pharaoh|Moses|Joseph|Martha|Mary Magdalene|Angels|Aaron|Mockers|Nehemiah): /);
   if(speaker){Speech.say($('div').textContent.slice(speaker[0].length)+' '+$('b').textContent,speaker[1]);return;}
   const voice=set.dawn&&set.turn?set.words[set.turn-1][0]:set.exchange?(set.exchange.replied?set.exchange.replyVoice:set.exchange.openVoice):line.role;
   Speech.say((set.exchange?'':voice+'. ')+$('div').textContent+' '+$('b').textContent,voice);
 }
 function setHint(str){if(answer!==str){answer=str;$('b').textContent=str;}}
 const hostSlot=(S.level.id==='8-8'||S.level.id==='6-1'||S.level.id==='2-5'||S.level.id==='1-1'||S.level.id==='7-1'||S.level.id==='8-3'||S.level.id==='2-2'||S.level.id==='5-2'||S.level.id==='5-1'||S.level.id==='4-5'||S.level.id==='4-4'||S.level.id==='3-2'&&script===scripts['3-2']||S.level.id==='7-2'&&script===scripts['7-2']||S.level.id==='4-3'&&(script===acts['4-3'].armor||script===scripts['4-3']))?S.storyCast?.actors[0]?.player?.slot??null:null;
 let requestedSlot=null,leadSlot=hostSlot,prophetSlot=null,motherSlot=null,returningMoses=null,returningAbigail=null,maryRun=null,roster=[],helpers=[],tapKey='Action',hopKey='Tap';
 const available=p=>p.joined&&!p.lostSaid;
 const actionName=d=>d==='kb1'?'E':d==='kb2'?'Right Shift':d?.startsWith('gp')?'Y':'Action';
 const deviceState=p=>p.joined?(p.lostSaid?'away':p.device):'';
 const seatColors=[0x60caff,0xff8383,0xc5e354,0xd0a3fa];
 // Pass the part without moving the actor, its props or its scene progress.
 function nextDriver(){
   if(kind==='pages'||success)return;
   const active=S.players.filter(available);
   if(active.length<2)return;
   const seat=active.indexOf(people[0].p);
   if(seat>=0)return active[(seat+1)%active.length];
 }
 function syncSeats(){
   const active=S.players.filter(available);
   if(!active.length)return;
   // Exchange controllers on the existing actors. Never reset the scene or move
   // a carried item when the lead goes away. Reconnection restores the team.
   const first=people[0];
   if(!available(first.p)){
     const backup=people.find(a=>available(a.p));
     if(backup)[first.p,backup.p]=[backup.p,first.p];
     else first.p=active[0];
   }
   if(!active.some(p=>p.slot===requestedSlot))requestedSlot=null;
   if(!active.some(p=>p.slot===leadSlot))leadSlot=null;
   if(!active.some(p=>p.slot===prophetSlot))prophetSlot=null;
   const live=set.den||['campCall','locustPlea','darkDays','lastAudience'].includes(kind)||['sisters','stretcher','forgiveRoof','weep','midnightSong','timbrels','path','ford','pages'].includes(kind);
   if(live&&!set.deadline&&!success){
     for(const p of active){
       if(people.some(a=>a.p===p))continue;
       const i=people.length;
       const roles=rolesFor(S.level.id,line,line.originalIndex??index,i+1);
       const role=kind==='campCall'?roles.find(r=>!people.some(a=>a.role===r)):roles[i];
       if(kind==='sisters'&&!role)continue;
       const a=makeActor(p,i,role,active.length);
       if(set.pads.length){
         const leader=Math.max(...people.map(b=>b.x));
         const pad=set.pads.filter(b=>b.x<=leader).at(-1);
         a.x=pad?.x??Math.min(leader,-6);a.h=pad?.y??0;
         a.rejoined=true;a.grounded=true;a.grace=.12;
       }else if(kind==='sisters'&&role==='Mary'){
         if(set.waitingMary)set.waitingMary.visible=false;
         a.x=5;
       }else a.x=kind==='stretcher'?(i%2?1:-1)*(i<2?5:6):Math.max(-9,first.x-i);
       a.m.position.set(a.x,kind==='stretcher'?3.22:a.h,i%2?-.59:.59);
       people.push(a);
     }
   }
   helpers=active.filter(p=>!people.some(a=>a.p===p));
   if(helpers.length&&!set.pathHelp&&!set.pads.length&&!set.den)makePathHelp(set);
   for(const a of people){
     const color=seatColors[a.p.slot];
     if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color}));
     a.band.material=paints.get(color);
     a.band.visible=available(a.p)&&active.length>1;
   }
 }
 function castLabel(){
   roster=S.players.map(deviceState);
   hud.classList.toggle('solo',people.length===1&&!helpers.length);
   const privateMeeting=kind==='warningArrows'&&set.turn>=4;
   const seats=(privateMeeting?people.slice(0,2):people).map(a=>(available(a.p)?'P'+(a.p.slot+1)+' ':'')+(a.role||a.p.role.name)).join(' · ');
   const note=!privateMeeting&&kind==='warningArrows'&&people.length>3?'P'+(people[3].p.slot+1)+' can steady the marker with Action in our game.':kind==='lastAudience'&&people.length>1?'Israelite helpers are just for our game.':kind==='locustPlea'&&people.length>2?'Egyptian helpers are just for our game.':kind==='gateMessage'&&people.length>1?'Hathach carried the message. Helpers are for our game.':people.some(a=>a.role?.startsWith('Reader'))?'Readers help tell the story.':['emptyField','scripture','rain'].includes(kind)?'We watch as readers in this game.':kind==='pages'?'':kind==='cross'?'Simon carried it. Helpers are just for our game.':
     people.some(a=>!a.role)?'Extra helpers are just for our game.':'';
   const driver=people[0].p,device=driver.device;
   const controls=people.filter(a=>available(a.p)).map(a=>a.p.device);
   const keys=(kb1,kb2,pad,touch)=>[...new Set(controls.map(d=>d==='kb1'?kb1:d==='kb2'?kb2:d?.startsWith('gp')?pad:touch))].join(' / ');
   const glass=coarse?.matches&&!controls.some(d=>d?.startsWith('gp'));
   const readers=controls.concat(helpers.map(p=>p.device));
   const readKey=glass?'':readers.some(d=>d?.startsWith('gp'))?'RT':device==='kb2'?'/':device==='kb1'?'Q':'';
   tapKey=glass?'Action':keys('E','Right Shift','Y','Action')||'Action';
   hopKey=glass?'Tap':keys('Space','Enter','A','Tap')||'Tap';
   buttons[3].textContent=(readKey?readKey+' · ':'')+'Read';
   const canPass=controls.length+helpers.length>1&&script.steps[index+1]&&script.steps[index+1].kind!=='pages';
   const key=device==='kb1'?'Tab':device==='kb2'?']':device?.startsWith('gp')?'RB':'Swap';
   const target=nextDriver();
   const back=device==='kb1'?'Shift+Tab':device==='kb2'?'[':device?.startsWith('gp')?'LB':'';
   const now=target&&back?'P'+(driver.slot+1)+' · '+back+' pass now to P'+(target.slot+1):'';
   const pass=canPass?(requestedSlot!==null?'Next lead · P'+(requestedSlot+1)+' · '+key+' change':key+' pass next part'):'';
   $('small').textContent=[people.length>1?seats:'',note,helpers.length?helpers.map(p=>'P'+(p.slot+1)+(set.pathHelp?' '+actionName(p.device):'')).join(' + ')+(set.pathHelp?' · Light the path':' · Join next scene'):set.pathHelp?'Partner Action lights the path':'',now,pass].filter(Boolean).join(' — ');
 }
 // Paint distant scenery and floor panels on the stage. These are independent
 // of the actor meshes, pads, story camera, and the authored changes of sky.
 const sceneryMaps=new Map();
 function panel(name,w,h,y,z,paint,floor=false){
   if(/jsdom/.test(navigator.userAgent||''))return;
   const key='illustration-'+name;
   if(!sceneryMaps.has(key)){
     const c=document.createElement('canvas');c.width=1536;c.height=floor?256:512;
     const ctx=c.getContext('2d');if(!ctx)return;
     paint(ctx);
     const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
     sceneryMaps.set(key,tex);
     paints.set(key,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false,fog:false}));
   }
   if(!geometries.has('paint-plane'))geometries.set('paint-plane',new T.PlaneGeometry(1,1));
   const m=new T.Mesh(geometries.get('paint-plane'),paints.get(key));m.scale.set(w,h,1);
   m.position.set(0,y,z);if(floor)m.rotation.x=-Math.PI/2;
   m.renderOrder=-3;stage.add(m);
 }
 // Painted plaster, timber and foliage use the existing meshes and batch count.
 function dressSet(m,style){
   if(/jsdom/.test(navigator.userAgent||''))return;
   const key='finish-'+style;
   if(!paints.has(key)){
     const c=document.createElement('canvas');c.width=c.height=256;
     const ctx=c.getContext('2d');if(!ctx)return;
     const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
     const wash=(a,b)=>{
       const g=ctx.createLinearGradient(0,0,0,256);g.addColorStop(0,a);g.addColorStop(1,b);
       rect(0,0,256,256,g);
     };
     if(style==='foliage'){
       wash('#bad15c','#245749');
       for(let i=0;i<320;i++){
         const y=256-i*.8;
         ctx.fillStyle=i%3?'#faff982e':'#10433535';ctx.beginPath();
         ctx.ellipse(i*107%256,y,8+i%9,4+i%5,Math.sin(i*9)*.7,0,Math.PI*2);ctx.fill();
       }
     }else if(style==='door'){
       wash('#522939','#994624');
       for(let x=0;x<256;x+=43)rect(x,0,4,256,'#331f21');
       for(const y of [22,191]){
         rect(0,y,256,16,'#ba743a');
         for(const x of [14,224])rect(x,y+4,10,8,'#52372c');
       }
       rect(196,119,16,14,'#ffc456');
     }else{
       const trim=style==='ocean'?'#185568':'#9b3b36';
       wash('#be8153','#ffe5a6');rect(0,225,256,31,'#bd7347');
       for(let i=0;i<31;i++)rect(i*117%256,i*73%256,14+i%22,7,'#85432c27');
       rect(0,29,256,8,trim);rect(0,38,256,4,'#fff0b2');
       for(let i=0;i<12;i++)rect(i*22+3,14,12,10,'#ffeab4');
       for(const x of [25,188]){
         rect(x-5,64,54,69,'#f8d08e');rect(x,69,44,58,'#42263a');
         for(const n of [11,28])rect(x+n,69,5,58,'#b76c42');
         rect(x-9,130,62,7,trim);
       }
       for(const x of [4,234])rect(x,154,18,44,trim);
     }
     const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
     sceneryMaps.set(key,tex);
     paints.set(key,new T.MeshLambertMaterial({map:tex}));
   }
   m.material=paints.get(key);
 }
 function stageArt(place,dark,sea,green,holy,illustrated){
   if(holy||['darkDays','soundingsFish','calm','handsAtSunset'].includes(kind))return;
   // Extend the waterline into the existing scenes without changing the boat or basket route.
   if(!illustrated&&sea&&['1-4','3-1','6-4','6-6','8-8'].includes(S.level.id)){
     const id=S.level.id,storm=id==='8-8'||id==='6-6',nile=id==='3-1';
     if(id==='8-8'&&kind==='lift'){
       scene.background.setHex(0x172541);
       // A side view of the ship before dawn. Keep rigging behind the sailors.
       panel('soundings-rig',31,8,3.73,-2.31,c=>{
         c.fillStyle='#493137';c.fillRect(0,442,1536,70);
         for(let x=0;x<1536;x+=94)c.fillRect(x,400,10,61);
         c.fillStyle='#965235';c.fillRect(0,399,1536,12);
         for(const x of [366,1080]){
           c.fillStyle='#392738';c.fillRect(x,0,21,455);
           for(let i=0;i<3;i++){
             c.beginPath();c.moveTo(x+11,18);
             c.lineTo(x-186-i*32,420);c.strokeStyle='#825547';c.lineWidth=5;c.stroke();
           }
           c.fillStyle='#733344';c.fillRect(x-225,0,455,132);
           c.fillStyle='#b15c49';c.fillRect(x-225,116,455,7);
           c.fillStyle='#412537';c.fillRect(x-244,131,498,14);
           for(const y of [155,167,179,191]){c.fillStyle='#d29354';c.fillRect(x-5,y,31,7);}
         }
       });
     }
     // Cover the front fascia of the stage all the way to the bottom of the frame.
     panel('water-edge-'+id,36,4,-1.99,7.026,c=>{
       const ramp=c.createLinearGradient(0,0,0,512);
       ramp.addColorStop(0,storm?'#0b3559':nile?'#106464':'#155689');ramp.addColorStop(1,storm?'#101e32':'#0d3946');
       c.fillStyle=ramp;c.fillRect(0,0,1536,512);
       for(let i=0;i<152;i++){
         const x=i*73%1536,y=i*103%440;
         c.fillStyle='#89e7ff28';c.fillRect(x,y,8+i%44,3);
       }
     });
     panel('tide-'+id,36,5,.018,4.54,c=>{
       const grad=c.createLinearGradient(0,0,0,256);
       grad.addColorStop(0,storm?'#3277a0':'#41acbb');
       grad.addColorStop(1,storm?'#0b3559':nile?'#106464':'#155689');
       c.fillStyle=grad;c.fillRect(0,0,1536,256);
       for(let i=0;i<195;i++){
         const x=i*377%1536,y=i*75%256;
         c.fillStyle=i%3?'#8ffaff78':'#ffebafaa';
         c.beginPath();c.moveTo(x,y);c.lineTo(x+42,y+6);c.lineTo(x+17,y-3);c.fill();
       }
     },true);
     if(nile)panel('papyrus',31,5,2.3,-2.55,c=>{
       for(let i=0;i<168;i++){
         const x=i*9.32,h=130+99*Math.cos(i*.17)+44*Math.sin(i*2.5);
         c.fillStyle=i%2?'#257662':'#628340';c.fillRect(x,512-h,5,h);
         c.fillStyle=i%3?'#98ad49':'#91612d';
         c.beginPath();c.moveTo(x,520-h);c.lineTo(x-29,477-h);c.lineTo(x+27,480-h);c.fill();
       }
     });
   }
   const court=place==='palace'&&S.level.id!=='7-3',town=place==='street'||place==='town';
   const wine=S.level.id==='5-7'?'#8d214d':'#284a6c';
   if(!illustrated&&!['cave','veil','calvary'].includes(place)&&!(place==='palace'&&!court)){
     const motif=S.level.id==='8-8'&&kind==='lift'?'soundings':court?'hall':dark?'moon':sea?'coast':green?'grove':town?'city':'sand';
     panel(motif,28.8,9.6,2.65,-6.9,c=>{
       const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
       const round=(x,y,w,h,col)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=col;c.fill();};
       const grad=c.createLinearGradient(0,0,0,512);
       grad.addColorStop(0,motif==='soundings'?'#162240':'#00000000');grad.addColorStop(.54,motif==='soundings'?'#283758':dark?'#53496ec0':court?'#ffad6dfc':green?'#ffeabbcc':'#ffcf9dcc');
       grad.addColorStop(1,dark?'#31334f':'#ffe3b2');rect(0,0,1536,512,grad);
       for(let j=0;j<3;j++){
         c.beginPath();c.moveTo(0,512);
         for(let x=0;x<=1600;x+=48)c.lineTo(x,188+j*57+35*Math.sin(x*.011+j*2)+19*Math.sin(x*.037+j)+13*Math.cos(x*.07));
         c.lineTo(1600,512);c.closePath();
         c.fillStyle=(dark||motif==='soundings'?['#505576','#3a405f','#242d48']:green?['#91b1a0','#668e78','#486d56']:sea?['#8899af','#627f97','#395871']:['#d78d69','#bd6e5c','#985453'])[j];c.fill();
       }
       if(court||town){
         for(let i=0;i<46;i++){
           const x=i*34,y=259+34*Math.sin(i*8)+17*Math.sin(i*3);
           rect(x,y,36,140,i%2?'#ce8063':'#df9767');rect(x-2,y,40,6,'#fbd092');
           for(let j=0;j<3;j++)rect(x+4+10*j,y+13,5,12,'#834952');
         }
       }
       if(green&&!dark){
         for(let i=0;i<38;i++){
           const x=i*42,y=298+22*Math.cos(i*4.2);
           round(x,y,44,40,'#396955');round(x-9,y-16,32,28,'#639151');round(x-18,y-29,21,15,'#96b852');
         }
       }
       if(court){
         rect(0,310,1536,122,'#77404a');rect(0,306,1536,8,'#efb456');
         for(let i=0;i<80;i++)rect(i*20,321,10,56,'#aa5852');
         for(let i=0;i<6;i++){
           const x=i*256;
           for(let j=0;j<3;j++){
             c.beginPath();c.moveTo(x,0);c.lineTo(x,76-j*4);
             c.quadraticCurveTo(x+128,235-j*33,x+256,76-j*4);c.lineTo(x+256,0);
             c.fillStyle=j===0?'#451d39':j===1?wine:'#5a1838';c.fill();
             c.strokeStyle='#dc984d';c.lineWidth=4;c.stroke();
           }
           const u=x+128;
           rect(u-2,119,4,65,'#683443');round(u,193,16,22,'#7b3b35');
           round(u,193,11,16,'#ffc355');round(u,193,6,12,'#fff1a6');
           const glow=c.createRadialGradient(u,193,3,u,193,65);glow.addColorStop(0,'#ffd5759c');glow.addColorStop(1,'#ffba4900');round(u,193,65,65,glow);
         }
       }
     });
   }
   if(court){
     panel('marble',29,4.37,-.019,4.8,c=>{
       const tile=['#cf9765','#e7bc88','#edd0a3','#e3ae79'];
       c.fillStyle='#986743';c.fillRect(0,0,1536,256);
       for(let i=0;i<4;i++)for(let j=0;j<24;j++){
         c.fillStyle=tile[(i+j)%2+2*(i%2)];c.fillRect(j*64+1,i*64+1,62,62);
       }
     },true);
   }
   if(court||town||green&&!sea&&place!=='tomb'){
     panel(court?'rug':town?'cobbles':'path',29,4.56,.027,.3,c=>{
       c.fillStyle=court?wine:town?'#c69469':'#dfba79';c.fillRect(0,0,1536,256);
       if(court){
         for(const y of [6,18,38,215,235,247]){
           c.fillStyle='#ffd17a';c.fillRect(0,y,1536,5);
         }
         for(let i=0;i<22;i++){
           c.save();c.translate(i*76,128);c.scale(1,2.1);c.rotate(Math.PI/4);
           c.lineWidth=3;c.strokeStyle='#f4b05480';c.strokeRect(-24,-24,48,48);
           c.fillStyle='#f2a35255';c.fillRect(-12,-12,24,24);c.restore();
         }
       }else if(town){
         for(let i=0;i<6;i++)for(let j=-1;j<21;j++){
           c.fillStyle=['#c89673','#d5a77e','#edc394'][(i*5+j+3)%3];c.fillRect(j*78+39*(i%2),i*43,76,40);
         }
       }else{
         for(let i=0;i<620;i++){
           c.fillStyle=i%2?'#ae6c3540':'#ffedb660';c.fillRect(i*419%1536,128+111*Math.sin(i*5),3+i%9,4);
         }
       }
     },true);
   }
 }
 // Build a coloured triangle set once at the cut. Dynamic actors, clues and
 // collisions are still owned by the episode. Never bake an interactive prop.
 let scenery=null,skyPlane=null,footlights=null;
 // Side view of the passage. Keep the bank behind the actors and the far
 // water visible through the spray. No collision or objective depends on it.
 let passage=null,shafts=null;
 function crossing(){
   const geo=new T.PlaneGeometry(34,9,82,22);
   const mat=new T.ShaderMaterial({
     uniforms:{elapsed:{value:0},opening:{value:0}},side:T.DoubleSide,
     vertexShader:`
       varying vec2 v;uniform float elapsed;
       void main(){
         v=uv;vec3 p=position;
         p.y+=v.y*(.39*sin(p.x*1.34+elapsed)+.24*sin(p.x*2.56-elapsed*2.));
         p.z+=.42*sin(v.y*5.+elapsed+p.x);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
     fragmentShader:`
       varying vec2 v;uniform float elapsed,opening;
       void main(){
         float t=elapsed; vec2 p=v*vec2(34.,9.);
         float bank=abs(p.x-17.)-opening*(5.8+.34*sin(p.y+t));
         if(bank<0.)discard;
         float sw=sin(1.6*p.x+t+p.y*.81)+.4*cos(3.6*p.x-p.y*.64+t);
         float caustic=sin(p.y*4.+sw*3.-2.*t);
         float shaft=pow(max(0.,sin(p.x*2.75+p.y*.88+sw*.52)),5.);
         vec3 c=mix(vec3(.026,.17,.35),vec3(.04,.74,.81),v.y);
         c+=vec3(.08,.23,.21)*(shaft*v.y+.33*smoothstep(.86,1.,caustic));
         for(int j=0;j<3;j++){
           float i=float(j);
           vec2 q=vec2(mod(p.x-t*(.45+i*.09)+i*2.66,7.2)-3.6,
                       p.y-2.95-i*1.46-.56*sin(p.x+t+i));
           float fish=1.-smoothstep(.96,1.,length(q*vec2(3.1,7.2)));
           if(q.x<-.18&&q.x>-.49&&abs(q.y+.03*sin(t*8.))<(-q.x-.18)*.55)fish=1.;
           c=mix(c,vec3(.02,.21,.29),fish*.77);
         }
         float froth=opening*(1.-smoothstep(0.,.35,bank))+smoothstep(.91,.99,v.y+.021*sw)+1.-smoothstep(.02,.12,v.y+.033*sw);
         gl_FragColor=vec4(mix(c,vec3(.81,1.,1.),min(1.,froth)*(.76+.21*caustic)),1.);
       }`
   });
   // Foreshortened strata carry the sand down the exposed face of the stage.
   for(let i=-13;i<=13;i++){
     box(i,-.22,7.03,1,.4,.13,i%3?0xc3884f:0xd79c60);
     box(i,-1.17,7.02,1,1.49,.11,i%2?0x975b3b:0x9f6342);
     for(let j=0;j<2;j++)oval(i+.38*j,.021,3+(i*7+j*5+69)%19*.18,.19,.052,.08,j?0xb07849:0xf3c58b);
   }
   passage=new T.Mesh(geo,mat);passage.position.set(0,4.34,-2.69);stage.add(passage);
 }
 function lightVeil(dawn,royal){
   const plane=new T.PlaneGeometry(32,11);
   shafts=new T.Mesh(plane,new T.ShaderMaterial({
     transparent:true,depthWrite:false,blending:T.AdditiveBlending,
     uniforms:{tick:{value:0},rise:{value:dawn?1:0},hall:{value:royal?1:0}},
     vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`
       varying vec2 v;uniform float tick,rise,hall;
       void main(){
         float x=v.x+.14*v.y+.006*sin(tick*.54);
         float b=smoothstep(.36,.97,sin(x*56.)+.31*cos(x*135.));
         float mask=smoothstep(.04,.74,v.y)*(.58+.42*b);
         float glow=exp(-10.*length((v-vec2(.71,.61))*vec2(1.5,.83)));
         float sunrise=rise*(.41+.59*smoothstep(0.,2.6,tick));
         gl_FragColor=vec4(1.,.79,.42,(.135-.056*hall)*mask+.67*glow*sunrise);
       }`
   }));
   shafts.renderOrder=1;shafts.position.set(0,4.35,-1.4);stage.add(shafts);
 }
 function clearStageArt(){
   for(const mesh of [passage,shafts])if(mesh){
     stage.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();
   }
   passage=shafts=null;
   wildlife.length=0;api.releaseShot?.(scene);
   for(const m of [scenery,skyPlane,footlights])if(m){
     m.parent?.remove(m);m.geometry.dispose();m.material.dispose();
     if(m.isInstancedMesh)m.dispose();
   }
   scenery=skyPlane=footlights=null;
 }
 function buildStageArt(place,dark,sea,green){
   const id=S.level.id,royal=place==='palace',battle=id==='4-3'&&place==='hill';
   const skull=place==='calvary'||id==='7-4'&&place==='dark';
   const dawn=place==='dawn'&&id==='7-5',tomb=dawn||place==='tomb';
   const wild=green||place==='night',city=place==='street'||place==='town'||skull;
   const eden=id==='1-1',evening=skull||dawn||battle,orchard=wild&&!sea;
   let seed=35+parseInt(id)*83+parseInt(id.split('-')[1])*5;
   const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
   let cue=0;
   const verts=[],tones=[],motion=[],cues=[],col=new T.Color();
   function pt(a,c,l=1,flex=0){
     col.setHex(c);
     const shade=dark&&!skull&&c!==0xffdc8c?.54:1;
     tones.push(col.r*l*shade,col.g*l*shade,col.b*l*(dark?.78:1));
     verts.push(...a);motion.push(flex);cues.push(cue);
   }
   function tri(a,b,c,t,k=1,flex=0){
     pt(a,t,k*.88);pt(b,t,k);pt(c,t,k*1.08,flex);
   }
   function quad(a,b,c,d,t,k=1){
     pt(a,t,k*.79);pt(b,t,k*.79);pt(c,t,k);pt(a,t,k*.79);pt(c,t,k);pt(d,t,k);
   }
   function slab(x,y,z,w,h,d,t){
     const a=x-w/2,b=x+w/2,l=y-h/2,u=y+h/2,n=z+d/2,f=z-d/2;
     quad([a,l,n],[b,l,n],[b,u,n],[a,u,n],t);
     quad([a,l,n],[a,l,f],[a,u,f],[a,u,n],t,1.08);
     quad([b,l,n],[b,l,f],[b,u,f],[b,u,n],t,.63);
     quad([a,u,f],[b,u,f],[b,u,n],[a,u,n],t,1.19);
   }
   function pillar(x,y,z,r,h,s,t,lean=0,n=9){
     const at=(i,high)=>{const a=i*6.283185/n,w=high?s:r;return [x+Math.sin(a)*w+(high?lean:0),y+(high?h:0),z+Math.cos(a)*w];};
     for(let i=0;i<n;i++){
       quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),t,.83+.25*Math.cos(6.28*(i+1)/n));
       if(s)tri(at(i,1),at(i+1,1),[x+lean,y+h,z],t,1.12);
     }
   }
   function rock(x,y,z,w,h,r,t,n=8){
     const ring=[];
     for(let i=0;i<n;i++){
       const a=i*6.283185/n,f=.78+.3*rand();
       ring.push([x+Math.sin(a)*w*f,y+h*(rand()*.36-.14),z+Math.cos(a)*r*f]);
     }
     const top=[x+w*.23,y+h,z],bottom=[x-w*.1,y-h,z];
     for(let i=0;i<n;i++){
       const a=ring[i],b=ring[(i+1)%n],f=.87+.19*rand();
       tri(a,b,top,t,f);tri(a,b,bottom,t,f*.63);
     }
   }
   function treeAt(x,y,z,s){
     const bark=dark?0x563b46:0x79422b;
     pillar(x,y-.45,z,.54*s,3.54*s,.22*s,bark,.42*s,7);
     for(const d of [-1,1]){
       pillar(x+.22*s,y+1.4*s,z,.24*s,1.66*s,.09*s,bark,d*1.52*s,6);
       pillar(x,y+.5*s,z,.31*s,-.68*s,.06,bark,d*.98*s,5);
     }
     const palette=dark?[0x21445b,0x284d54,0x487469]:dawn?[0x447354,0x80a752,0xcdb85d]:[0x17604d,0x398351,0x88af47];
     for(let i=0;i<14;i++){
       const a=i*2.4,X=x+s*Math.sin(a)*1.65,Y=y+s*(3.12+rand()*1.28),Z=z+s*Math.cos(a)*.96;
       rock(X,Y,Z,s*1.15,s*(.71+rand()*.52),s,palette[i%3],7);
       if(eden&&i%2===0)rock(X,Y-.67*s,Z+.52*s,.14,.18,.14,0xef7230,5);
       for(let k=0;k<5;k++){
         const u=X+rand()*1.5-.75;
         tri([u,Y,Z+.71],[u+.23,Y+.08,Z+.74],[u+.34,Y+.36,Z+.78],palette[(i+1)%3],1.2,.052);
       }
     }
   }
   // Gradient sky and moving cloud banks stay well behind every prop.
   const colors=sea?[0x25395b,0x658b99,0xbbced1]:skull?[0x26263d,0xa26566,0xffad73]:dark?[0x111e43,0x415277,0xffebb0]:
     dawn?[0x7174bb,0xffbc85,0xfff9c5]:battle?[0x5999bd,0xffc37a,0xfff1b5]:
     [0x328cc1,0xffe4ae,0xfff6c6];
   const time={value:0};
   skyPlane=new T.Mesh(new T.PlaneGeometry(76,70),new T.ShaderMaterial({
     uniforms:{clock:time,high:{value:new T.Color(colors[0])},low:{value:new T.Color(colors[1])},sunset:{value:new T.Color(colors[2])},side:{value:dawn?1:-1},night:{value:dark?1:0}},
     vertexShader:'varying vec2 skyXY;void main(){skyXY=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`
       varying vec2 skyXY;
       uniform float clock,side,night; uniform vec3 high,low,sunset;
       void main(){
         vec2 p=skyXY;float h=smoothstep(-1.,11.,p.y);
         vec3 ink=mix(low,high,h);float x=p.x+.085*clock;
         float r=distance(p,vec2(side*5.8,5.7));
         ink=mix(ink,sunset,exp(-r*.49)*.95);
         ink=mix(ink,sunset,1.-smoothstep(.73,.785,r));
         for(int j=0;j<3;j++){
           float f=float(j);float y=3.4+2.1*f+.57*sin(x*.37+3.*f)+.28*sin(x*1.04+f);
           float width=.2+.43*sin(.58*x+f*3.)+.18*cos(x*2.5+f);
           float mask=1.-smoothstep(max(.0,width),max(.0,width)+.33,abs(p.y-y));
           ink=mix(ink,mix(sunset,high,.28+.56*night),mask*.55*smoothstep(-.28,.14,width));
         }
         gl_FragColor=vec4(ink,1.);
       }`
   }));
   skyPlane.position.set(0,-3.5,-18);stage.add(skyPlane);
   if(dark&&!skull)for(let j=0;j<63;j++)rock(rand()*32-16,1+rand()*8,-14,.035,.042,.025,0xffdc8c,4);
   // Three receding ridgelines with deliberate gaps at the sunrise.
   for(let k=0;k<3;k++){
     const z=-14+k*2.6;
     const t=(skull?[0x805366,0x553951,0x382b43]:dark?[0x526080,0x364469,0x25294b]:
       wild?[0x8aa49e,0x507e78,0x235c55]:sea?[0x8497ad,0x4d7990,0x325167]:[0xce8e68,0xaf6452,0x814438])[k];
     let prev;
     for(let j=0;j<=49;j++){
       const x=j*.86-21,rise=1.6*Math.sin(x*.49+k*2.1)+Math.cos(x*1.13+k)*.51+rand()*.67;
       const y=2.58-k*1.06+rise*(dawn?.61:1)+.19*Math.cos(x*2.26+k);
       // Broken, cool facets recede toward the horizon.
       if(prev&&j%2)tri([x-.84,y-.3,z+.03],[x,y-.02,z+.03],[x+.39,y-1.64,z+.03],t,.79);
       if(prev)quad([prev[0],-5,z],[x,-5,z],[x,y,z],prev,t);
       prev=[x,y,z];
     }
   }
   if(city||royal||battle){
     for(let j=0;j<43;j++){
       const x=-15+j*.72,y=.26+rand()*.8+Math.abs(x)*.062,z=-7-rand()*.9;
       if(battle){
         if(Math.abs(x)<5.4)continue;
         const c=x<0?0x225575:0x953536;
         for(let u=0;u<3;u++){
           const X=x+u*.19,Y=y+u*.12;
           slab(X,Y-.46,z,.17,1.21,.25,c);rock(X,Y+.27,z,.12,.15,.11,0xe0ae76,5);
           slab(X+.16,Y+.29,z,.032,1.43,.04,0x503035);
         }
         if(j%5===0){
           slab(x,y+1,z,.06,3,.08,0x4b3026);
           tri([x,y+2.43,z],[x,y+1.69,z],[x+1.17,y+2.08,z],c,1.32,.19);
         }
       }else{
         const h=y+(j%6===0?1.22:0);
         slab(x,h*.5,z,.92,h,1.1,skull?0x513a4c:0xb47752);
         slab(x,h,z,1,.12,1.23,skull?0x94636a:0xffdaa0);
         slab(x-.14,h-.33,z+.57,.16,.23,.07,j%3?0x4b3942:0xffdc8c);
       }
     }
   }
   if(royal){
     const tile=id==='5-7'?0x115766:id[0]==='3'||id[0]==='2'?0x95452b:0x253d82;
     for(let j=-4;j<=4;j++){
       const x=j*4.15;
       slab(x,1.59,-6,4.14,3.37,.5,tile);
       for(let k=0;k<7;k++){
         const X=x-1.8+k*.6;
         for(const y of [.57,2.66]){
           quad([X-.26,y,-5.71],[X,y+.29,-5.71],[X+.26,y,-5.71],[X,y-.29,-5.71],0xdca74c);
           rock(X,y,-5.68,.15,.15,.06,0x308391,4);
         }
       }
       for(const y of [.15,1,2.18,3.13])slab(x,y,-5.65,4.17,.093,.14,0xffca64);
       for(let k=-1;k<=1;k++)slab(x+k*1.08,1.58,-5.64,.94,.86,.13,0x163850);
       pillar(x,.03,-3.95,.42,7,.295,0xffdb9f);
       for(const [y,r,h,c] of [[0,.69,.33,tile],[.33,.58,.21,0xf7bf55],[.54,.48,.08,tile],[5.72,.43,.19,0xfcbd55],[5.91,.6,.34,tile],[6.25,.75,.19,0xffcd63]])pillar(x,y,-3.95,r,h,r,c);
       slab(x,6.9,-4,4.18,.93,1.7,tile);slab(x,6.52,-4,4.2,.12,1.86,0xf7b759);
       for(let k=0;k<12;k++){
         const X=x+k*.346,Y=5.57+.74*Math.pow((k-6)/6,2);
         quad([X,Y,-3.64],[X+.35,5.57+.74*Math.pow((k-5)/6,2),-3.64],[X+.35,6.48,-3.64],[X,6.48,-3.64],k%2?0xa42e49:0x80253e);
         slab(X+.18,Y,-3.64,.35,.09,.1,0xffbd58);
       }
       slab(x+2.06,5.8,-4,.043,2.5,.043,0x5b3130);
       pillar(x+2.06,4,-4,.13,.68,.28,0xffdc8c,0,6);
       pillar(x+2.06,4.68,-4,.33,.28,.04,0x874524);
     }
   }else if(orchard&&kind!=='flax'&&id!=='8-10'){
     for(const x of [-13,-10,-5.6,1.55,7.85,12.6]){
       if(tomb&&x>0&&x<10)continue;
       treeAt(x,0,-5.83,.84+.48*rand());
     }
   }
   if(tomb){
     for(let i=0;i<28;i++){
       const X=2.12+(i%7)*1.02,Y=Math.floor(i/7)*.98;
       if(Y<2.9&&Math.abs(X-5)<1.5)continue;
       rock(X,Y,-3.24,.99,1.02,1.14,i%3?0xa97d63:0xd5a77c);
     }
     slab(5,1.44,-2.15,2.31,2.98,.2,0x291f31);
     for(const d of [-1,1])for(let k=0;k<4;k++)slab(5+1.42*d,.36+k*.73,-1.8,.61,.708,.83,0xe5bb8e);
     slab(5,3.27,-1.8,3.68,.68,.88,0xffdb9e);
     for(let i=0;i<13;i++)rock(1.7+.56*i,4.12+rand()*.31,-3.1,.82,.53,1.21,i%2?0x618341:0x8eaa52);
   }
   if(royal&&id==='5-7'){
     // Carved winged rosettes in each recessed panel of the palace.
     for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++){
       const x=j*4.15+k*1.08,y=1.58,z=-5.56;
       for(let n=0;n<8;n++){
         const a=n*Math.PI/4,u=.385*Math.sin(a),v=.385*Math.cos(a);
         quad([x,y,z],[x+u*.51-v*.17,y+v*.51+u*.17,z],[x+u,y+v,z],[x+u*.51+v*.17,y+v*.51-u*.17,z],n%2?0x47b3ad:0xf3b351);
       }
       rock(x,y,z+.05,.118,.118,.065,0xffd884,6);
     }
   }
   if(skull&&line.object==='crosses'&&kind==='climb'){
     // Visual extensions only, kept behind the actual stair treads.
     for(let i=0;i<12;i++){
       const x=.86+i*.84;
       rock(x,.51,-1.84,1.61,1.58+rand()*.4,1.62,0x613e47);
     }
     for(let i=0;i<5;i++){
       const x=i*2-3;
       slab(x,.38*(i+1)-.065,2.01,2,.117,.11,0xc28b69);
       for(let j=0;j<=i;j++)rock(x-.57+(j%3)*.54,.24+j*.295,2.04,.69,.27,.19,0x90615b);
     }
   }
   // Mid-distance action shares the painted set's draw call. The extra
   // channel is a rigid motion tag, separate from the per-vertex wind.
   const tableau=(tag,draw)=>{const last=cue;cue=tag;draw();cue=last;};
   const blossom=(x,y,z,s,c)=>{
     for(let k=0;k<5;k++){
       const a=k*1.256637;
       tri([x,y,z],[x+s*Math.sin(a-.59),y+s*Math.cos(a-.59),z+.03],
           [x+s*Math.sin(a+.59),y+s*Math.cos(a+.59),z+.03],c);
     }
     rock(x,y,z+.04,.04,.04,.02,0xffac23,4);
   };
   if(eden||dawn){
     // A receding stream, an arched bank and cascading water in the garden.
     if(eden){
       for(let j=0;j<17;j++){
         const X=-2.87+j*.43,Y=3.35+Math.sin(j*1.1)*.44;
         rock(X,1,-8.9,.79,Y-1,.97,0x426365);
         rock(X,Y-.36,-8.89,.89,.66,.87,0x669741);
       }
       for(let j=0;j<19;j++){
         const X=-.94+j*.138,Y=3.31+.23*Math.sin(j*.4),z=-7.21+rand()*.31;
         quad([X-.18,0,z+.95],[X+.13,0,z+.95],[X+.14,Y,z],[X-.04,Y,z],j%3?0x47b5c4:0x97eeec);
         tableau(11+j*.1,()=>slab(X,1.1,z+.92,.064,.55,.06,0xe2fff9));
         rock(X,.17,-6.03,.41,.31,.53,0xc3f8ef);
       }
       quad([-2,.06,-6],[2,.06,-6],[10,.06,-2.61],[-5,.06,-2.61],0x419ea3);
       for(let i=0;i<23;i++)slab(rand()*6-2,.09,-3-rand()*1.8,.18+rand()*.37,.02,.047,0x90e2d3);
     }
     for(let j=0;j<74;j++){
       const x=rand()*26-13,z=-2.22-rand()*.46;
       if(dawn&&x>2.6&&x<8.3)continue;
       const h=.1+rand()*.44;
       tri([x-.09,0,z],[x+.07,0,z],[x+.05,h,z],0x438550);
       blossom(x+.05,h,z,.085+rand()*.096,[0xffcd42,0xfaf0c7,0xff8865,0xaea1ee][j%4]);
     }
     for(let j=0;j<21;j++)tableau(3+j*.07,()=>{
       const x=rand()*23-11,y=rand()*4+.48;
       for(const d of [-1,1])tri([x,y,-2.04],[x+d*.134,y+.02,-2.06],[x+d*.11,y+.14,-2.04],dawn?0xffe19b:0xffad47);
     });
   }
   if(royal){
     const egypt=id[0]==='2'||id[0]==='3',persia=id==='5-7';
     for(let n=-3;n<=3;n++){
       const x=n*4.15+2.075;
       if(egypt){
         // Painted papyrus capitals, striped shafts and a solar disk.
         for(let j=0;j<5;j++)pillar(x-2.075,4.61+j*.18,-3.95,.378+j*.067,.19,.45+j*.067,j%2?0xf2ba4f:0x137f83);
         rock(x,1.55,-5.39,.48,.49,.09,0xf99736,12);
         for(let j=0;j<6;j++)for(const d of [-1,1])
           tri([x,1.59,-5.43],[x+d*1.51,1.94+j*.05,-5.43],[x+d*(.48+j*.19),1.12+j*.1,-5.43],j%2?0x20aaab:0xffce56);
       }else if(persia){
         // Scalloped valances, embroidered borders and hanging tassels.
         for(let j=0;j<24;j++){
           const X=x-2.075+j*.173,v=u=>4.33+1.57*Math.pow((u-12)/12,2);
           quad([X,v(j),-3.42],[X+.175,v(j+1),-3.42],[X+.175,6.24,-3.42],[X,6.24,-3.42],j%3?0x8f1946:0xb03352);
           quad([X,v(j)-.11,-3.4],[X+.175,v(j+1)-.11,-3.4],[X+.175,v(j+1),-3.4],[X,v(j),-3.4],0xffc465);
           if(j%3===0)pillar(X,v(j)-.39,-3.4,.075,.29,.017,0xffbf4d,0,5);
         }
         for(const d of [-1,1]){
           const X=x+d*1.45;
           pillar(X,0,-3.3,.24,.86,.075,0xe6a451);pillar(X,.86,-3.3,.08,.22,.26,0xffbf42);
           tri([X-.15,1.09,-3.31],[X+.15,1.09,-3.31],[X,1.57,-3.31],0xffed87,1.24,.089);
         }
       }else{
         for(let j=0;j<5;j++)slab(x-1.6+j*.8,3.34,-5.83,.52,.59,.41,0x245290);
         for(let j=0;j<8;j++)slab(x-1.7+j*.47,2.34,-5.47,.23,.08,.05,0xf9b349);
       }
     }
   }
   if(city&&!skull&&!dark&&id[0]!=='1'){
     // Arcades, shaded lanes and market traders behind the walkable strip.
     const roman=+id[0]>=6;
     for(let n=-2;n<=2;n++){
       const x=n*5.7,z=-5.36;
       if(roman){
         for(let k=0;k<12;k++){
           const p=(j,r)=>[x+Math.cos(j*Math.PI/12)*r,1.1+Math.sin(j*Math.PI/12)*r,z];
           quad(p(k,1.76),p(k+1,1.76),p(k+1,2.18),p(k,2.18),k%2?0xe6b889:0xf7d39a);
         }
         for(const d of [-1,1])pillar(x+d*1.97,0,z,.23,1.17,.22,0xffdb9f);
       }else{
         for(let j=0;j<9;j++)slab(x-1.6+j*.4,1.88,z,.41,.14,1.13,j%2?0xa6382a:0xe2ad68);
         for(const d of [-1,1])slab(x+1.68*d,.9,z,.075,1.9,.08,0x663a23);
         slab(x,.34,z+.38,3,.68,.5,0x764124);
         for(let j=0;j<13;j++)rock(x-1.3+j*.21,.73,z+.42,.14,.17,.13,j%2?0xd24f22:0xe5b538,5);
       }
       for(let j=0;j<2;j++)tableau(6+(n+2)*.42+j*.17,()=>{
         const X=x-.71+j*1.45;
         pillar(X,0,-3.57,.25,.97,.138,j?0x288084:0x973f3c);
         rock(X,1.09,-3.57,.16,.22,.17,0xb87a53);
         rock(X,1.22,-3.57,.2,.114,.187,j?0xf2d99b:0x49312d);
         slab(X,.58,-3.58,.39,.08,.41,0xe0a75b);
       });
     }
   }
   if(battle){
     for(const d of [-1,1])for(let j=0;j<15;j++)tableau(9+j*.04,()=>{
       const x=d*(6.48+j*.39);
       pillar(x,0,-4.91,.26,1.05,.172,d<0?0x20588b:0x933934);
       rock(x,1.19,-4.91,.168,.2,.175,0xc78159,6);
       rock(x,1.36,-4.91,.207,.13,.219,0xc09b61,6);
       rock(x,.68,-4.63,.24,.39,.05,d<0?0x306e9a:0xb15e3e,7);
       rock(x,.68,-4.55,.084,.1,.045,0xffc370,6);
     });
   }
   // Set extensions are baked into the existing draw. The playable objects stay independent.
   if(id==='1-3'&&place==='ark'){
     for(let j=-6;j<=6;j++){
       const x=j*2.48;
       for(let k=0;k<8;k++){
         const c=[0x874527,0x995234,0x804633,0x985935][(k+j+8)%4];
         slab(x,k*.34,-4.4,2.48,.325,.19,c);
         slab(x+.1,k*.34+.117,-4.28,1.68,.014,.03,0xb8784f);
       }
       slab(x,1.6,-3.93,.21,3.6,.38,0x522719);
       for(const y of [.24,2.38,3.2]){
         slab(x,y,-3.92,.27,.19,.45,0x442f29);
         rock(x,y,-3.67,.045,.056,.022,0xe9b766,5);
       }
       slab(x,3.42,-4,2.51,.22,1.47,0x6d371f);
       slab(x,3.58,-4,2.51,.11,1.57,0xb1703d);
       if(j%2===0){
         pillar(x+.32,2.05,-3.83,.134,.36,.13,0xffdb74,0,6);
         pillar(x+.32,2.41,-3.83,.19,.17,.04,0x69351e,0,6);
       }
     }
     for(let j=-9;j<=9;j++){
       const x=j*1.6;
       slab(x,.014,.14,1.58,.019,4.67,j%2?0xa0603b:0xbf8052);
       for(let n=0;n<6;n++)slab(x+rand()*1.22-.6,.026,rand()*4-1.8,.021,.009,.54,0xd8955b);
     }
     // Distant animals share the deck geometry and cost no extra draws.
     for(const x of [1.07,2.26]){
       const z=-1.66;
       for(const a of [-1,1])for(const b of [-1,1])
         pillar(x+.27*a,.035,z+.115*b,.046,.39,.069,0x593a28,0,6);
       rock(x,.49,z,.52,.33,.29,0xd19759,12);
       rock(x+.33,.68,z,.23,.37,.21,0xaa6938,10);
       rock(x+.46,.89,z,.243,.226,.187,0xf4d79a,12);
       for(const a of [-1,1]){
         pillar(x+.43,1,z+a*.078,.067,.29,.005,0x644334,-.15,6);
         rock(x+.53,.93,z+a*.165,.045,.047,.047,0x211815,6);
       }
     }
     for(const x of [8.1,8.84]){
       slab(x,.24,-1.7,.73,.45,.56,0x9c5e39);
       rock(x,.68,-1.7,.33,.211,.176,0xfff8d4,10);
       rock(x-.18,.84,-1.7,.147,.139,.131,0xfffbea,9);
       rock(x-.246,.869,-1.584,.028,.029,.035,0x221b17,6);
       tri([x-.27,.86,-1.65],[x-.47,.805,-1.65],[x-.27,.781,-1.65],0xf49531);
     }
     if(kind==='walk'){
       slab(0,-.16,5.5,36,.31,6.5,0x95804e);
       for(let i=0;i<210;i++){
         const x=rand()*32-16,z=rand()*4+2.6;
         tri([x,0,z],[x+.12,0,z],[x-.085,rand()*.31,z],i%2?0x77733a:0xc4a754);
       }
     }
     if(kind==='climb')for(let k=0;k<9;k++)for(let j=-40;j<40;j++){
       const x=j*.42,z=2.61+k*.56;
       const top=u=>.096+.036*k+.09*Math.sin(u*2.7+k)+.08*Math.cos(u*.9-k);
       quad([x,-.16,z],[x+.43,-.16,z],[x+.43,top(x+.42),z+.41],[x,top(x),z+.41],k%2?0x28607b:0x33869b);
       if(j%4===0)tri([x,top(x),z+.41],[x+.47,top(x)+.03,z+.41],[x+.25,top(x)+.097,z+.43],0xc8eeea,1,.045);
     }
     if(kind==='climb')for(let i=0;i<92;i++){
       const x=rand()*30-15,y=rand()*8;
       tableau(16+i*.009,()=>tri([x,y,-2.72],[x+.021,y,-2.72],[x+.155,y+.44,-2.72],0x8fbed1));
     }
   }
   if((id==='3-8'&&kind==='flax')||(id==='5-3'&&kind==='hotHill')){
     const fortress=id==='3-8';
     for(let j=-5;j<=5;j++){
       const x=j*3.5,z=fortress?-6:-8.4,h=j%2?3.14:5.2;
       for(let k=0;k<9;k++)for(let u=0;u<3;u++)
         slab(x+u*1.17-1.17+(k%2?.16:0),h*(k+.5)/9,z,1.165,h/9-.027,.56,
           fortress?[0x647193,0x676889,0x817b99][(k+u)%3]:[0xc47847,0xc58965,0xb76742][(k+u)%3]);
       for(let u=-2;u<=2;u++)slab(x+u*.73,h+.22,z,.46,.52,.64,fortress?0x9f90a2:0xebae78);
       slab(x,h-.25,z,3.61,.17,.82,fortress?0xada1ac:0xf4c78f);
       if(!(j%2))for(const d of [-1,1]){
         slab(x+d*.75,h-1.2,z+.32,.28,.7,.09,fortress?0xffdc8c:0x573736);
         if(fortress)slab(x+d*.75,h-1.1,z+.399,.03,.9,.02,0x633e29);
       }
       if(!fortress&&j%2===0){
         slab(x,h-2.03,z+.43,3.48,.39,.09,0x146175);
         for(let v=-3;v<=3;v++)rock(x+v*.46,h-2,z+.51,.09,.153,.056,0xffce74,4);
       }
     }
   }
   if(id==='5-5'&&royal){
     // Bronze censers frame the court. The three friends appear later, at the appointed scene.
     for(const x of [-10.37,-6.22,-2.07,2.07,6.22,10.37]){
       pillar(x,0,-3,.51,.32,.35,0x9a542d);
       pillar(x,.32,-3,.25,1.04,.17,0xe7a74a);
       pillar(x,1.36,-3,.23,.49,.69,0x954631);
       for(let j=0;j<11;j++){
         const X=x+.42*Math.sin(j*1.4),Y=1.77+rand()*1.25;
         tri([X-.16,1.78,-2.84],[X+.15,1.78,-2.84],[X,Y,-2.77],j%2?0xff7825:0xffdd45,1.15,.14);
       }
       for(let j=0;j<8;j++)tableau(14+j*.08,()=>rock(x+rand()*.84-.42,2.36,-2.66,.022,.052,.02,0xffbd6a,4));
       for(let d=-1;d<=1;d+=2)for(let j=0;j<3;j++){
         const X=x+d*(.81+.37*j);
         pillar(X,0,-3.84,.215,1.19,.118,[0x982b4a,0x308486,0x504391][j]);
         rock(X,1.29,-3.84,.17,.22,.18,0xb97851,6);
         pillar(X,1.43,-3.84,.2,.21,.135,j===1?0xf0b649:0xffe6a8,0,6);
       }
     }
   }
   // Fade the front fascia to a deep tone instead of exposing the lower
   // half of the stage as a single blank strip.
   const edge=sea?0x163f5b:royal?0x543048:skull?0x3b283a:dark?0x142138:wild?0x164a40:0x754134;
   quad([-23,-14,7.12],[23,-14,7.12],[23,0,7.12],[-23,0,7.12],edge);
   if(royal){
     for(let i=-16;i<=16;i++){
       const x=i*1.15;
       slab(x,-.16,7.16,1.15,.19,.05,0xb97c41);
       quad([x-.49,-.88,7.22],[x,-.36,7.22],[x+.49,-.88,7.22],[x,-1.4,7.22],0x956147);
       rock(x,-.88,7.24,.32,.32,.06,0x155766,4);
     }
   }else if(!sea)for(let i=0;i<43;i++){
     const x=i*.86-18;
     const depth=.27+rand()*.52;
     rock(x,-.63,7.15,1.06,depth+.19,.66,wild?0x285945:skull?0x503440:0x925139,6);
     if(wild)for(let j=0;j<3;j++){
       const X=x+rand()*.82;
       tri([X,0,7.61],[X+.22,0,7.61],[X+.17,-.19-rand()*.81,7.83],j%2?0x498143:0x5b9548,1,.046);
     }
   }
   if(!sea){
     // The action strip stays clear. Foliage frames the lower camera border.
     const lush=wild&&!skull;
     for(let j=0;j<66&&!royal;j++){
       const x=rand()*31-15.5,z=rand()<.58?-2.9-rand()*2.7:3.43+rand()*3;
       const h=(z<0?.67:.29)*(.55+rand());
       rock(x,0,z,.31+rand()*.61,h,.68,lush?(j%2?0x447e39:0x32654a):skull?0x563f4d:0x91583b,6);
       for(let i=0;i<5;i++){
         const X=x+rand()*.62-.31;
         tri([X-.13,.01,z],[X+.08,.02,z],[X+rand()*.63-.28,h+.14+rand()*.28,z],lush?0x92bc47:skull?0x996e62:0xdb9b48,1,.072);
       }
       if(lush&&j%2)rock(x,h+.105,z,.117,.094,.12,j%3?0xffca53:0xffebe1,5);
     }
   }
   if(!royal&&!sea){
     // Small foreground clusters act as a frame, never covering the playable lane.
     if(wild&&!skull&&kind!=='flax')for(const side of [-1,1])for(let j=0;j<18;j++){
       const x=side*(8.6+j*.31),z=6.1+.62*rand(),h=.22+rand()*.75;
       tri([x-.24,0,z],[x+.19,0,z],[x+side*.38,h,z],j%2?0x226551:0x438251,.9,.081);
     }
     // Sunlit contours across the path, with broken stone strata below it.
     for(let i=0;i<196;i++){
       const x=rand()*31-15.5,z=2.68+rand()*4.24,r=rand();
       tri([x,.012,z],[x+r*.74,.012,z],[x-.28,.012,z+.115],wild?0x869a47:skull?0x70515a:0xc8925c);
     }
   }
   // Small, chapter-specific scenic flats behind the actors. Select by story beat,
   // so a change of place (or a later revelation) can't be shown too early.
   const dressing={
     '1-2':['twist','orchard'], '1-3':['walk','rope'], '1-5':['build','clay'],
     '2-1':['question','stars'], '2-2':['wellPrayer','oasis'], '2-3':['ridge','trail'],
     '2-4':['ramInstead','thicket'], '2-5':['signal','grain'], '2-6':['steward','lotus'],
     '3-3':['hyssop','street'], '3-4':['eastWind','rushes'], '3-5':['dawnManna','camp'],
     '3-7':['build','weave'], '3-8':['flax','flax'], '3-9':['walk','egypt'],
     '4-1':['fieldWelcome','field'], '4-2':['hush','lamp'], '4-3':['sling','ridge'],
     '4-5':['path','vine'], '4-6':['build','quarry'], '5-1':['provision','oil'],
     '5-2':['underTree','broom'], '5-3':['hotHill','brick'], '5-4':['threshold','incense'],
     '5-6':['doors','stone'], '5-8':['inspectWall','rubble'], '6-1':['seeChild','pasture'],
     '6-2':['path','nightRoad'], '6-3':['stretcher','ladder'], '6-5':['littleLunch','lake'],
     '6-7':['seek','court'], '7-1':['walk','cliffs'], '7-2':['jerichoWelcome','palms'],
     '7-5':['call','garden'], '7-6':['sisters','lilies'], '8-1':['walk','city'],
     '8-2':['seek','meal'], '8-3':['runAlongside','dunes'], '8-4':['damascusLight','fort'],
     '8-5':['run','pillars'], '8-7':['uproar','portico'], '8-14':['council','hall']
   }[id];
   if(dressing&&kind===dressing[0]){
     const feature=dressing[1],amber=0xffdc8c,earth=0x8a472a;
     const repeat=(count,make)=>{for(let i=0;i<count;i++)make((i+.5)*30/count-15,i);};
     const jar=(x,y,z,c)=>{
       pillar(x,y,z,.146,.48,.312,c,0,8);pillar(x,y+.48,z,.312,.22,.119,c);
       pillar(x,y+.686,z,.152,.1,.155,amber);
       pillar(x,y+.37,z,.283,.079,.31,amber);
     };
     const leafFan=(x,h,z,s)=>{
       pillar(x,-.06,z,.17,h,.097,0x855037,.21);
       repeat(11,(_,i)=>{
         const u=Math.cos(i*2.4),v=Math.sin(i*2.4);
         tri([x+.18,h-.03,z],[x+.21+u*.67*s,h+.57*s,z+v*.72],[x+.19+u*1.75*s,h+s*(.1+Math.sin(i*6)),z+v*1.26],i%2?0x287048:0x70932e,.91,.07);
       });
     };
     const distant=(x,h,z,c)=>{
       slab(x,h*.5,z,1.74,h,.85,c);
       slab(x,h,z,1.84,.12,.96,0xf4bd81);
       for(const d of [-1,1])slab(x+.43*d,h-.39,z+.47,.18,.38,.06,dark?amber:0x66352b);
     };
     switch(feature){
       case 'orchard':case 'vine':case 'garden':case 'lilies':case 'thicket':case 'broom':
         repeat(64,(x,i)=>{
           const h=(feature==='garden'?.32:feature==='lilies'?.55:1.42)*(.5+rand());
           const z=-2.46+rand()*.33;
           if(feature==='thicket'||feature==='broom'){
             const c=feature==='thicket'?0x66432e:0x81823f;
             for(const d of [-1,1])tri([x,0,z],[x+.12,0,z],[x+.41*d,h,z],c,1,.037);
           }else{
             rock(x,h*.51,z,.47,h*.68,.38,feature==='vine'?0x658131:0x367944);
             const c=feature==='orchard'?0xf15d39:feature==='vine'?0x59355e:feature==='lilies'?0xfff6df:i%2?0xffbfd3:0xffda63;
             for(let k=-1;k<2;k++)rock(x+k*.087,h+.061*Math.abs(k),z+.27,.093,.125,.077,c,5);
           }
         });break;
       case 'stars':
         repeat(185,(x,i)=>{
           const y=1+rand()*6,h=i%15?.018:.096;
           tri([x-h,y,-4],[x+h,y,-4],[x,y+h*2,-4],amber);
           tri([x-h,y,-4],[x+h,y,-4],[x,y-h*2,-4],amber);
         });break;
       case 'palms':case 'oasis':case 'nightRoad':
         repeat(feature==='palms'?6:4,(x,i)=>leafFan(x,2.3+.62*(i%3),-3,1.12));break;
       case 'trail':case 'ridge':case 'cliffs':case 'dunes':case 'rubble':case 'stone':case 'quarry':
         repeat(27,(x,i)=>{
           const h=feature==='cliffs'?1.56+rand()*3.5:feature==='ridge'?.82:feature==='dunes'?1.1:.26+rand()*.81;
           const c=feature==='dunes'?0xd78d43:feature==='cliffs'?0xbb6133:i%2?0xa36947:0xd79f6b;
           if(feature==='quarry')for(let j=0;j<1+i%3;j++)slab(x,j*.55+.28,-3,1.09,.53,.96,j%2?0xf7d298:0xc99c62);
           else rock(x,.16,-3.66,1.24,h,.91,c);
           if(feature==='rubble')for(let j=0;j<i%4;j++)slab(x,.21+j*.39,-2.28,1.07,.37,.41,0x896a65);
         });break;
       case 'camp':case 'pasture':
         repeat(7,(x,i)=>{
           const h=1.3+rand()*.64;
           tri([x-1.85,0,-5],[x+1.85,0,-5],[x,h,-5],i%2?0xcf944f:0x934326);
           tri([x-.49,0,-4.94],[x+.49,0,-4.94],[x,h,-4.94],0x472532);
           pillar(x,0,-4.89,.036,h+.28,.036,earth);
         });break;
       case 'grain':case 'rushes':case 'flax':case 'field':
         repeat(90,(x,i)=>{
           const h=(feature==='rushes'?1.53:feature==='flax'?.44:.82)*(.63+rand()*.67);
           const c=feature==='rushes'?0x518255:feature==='flax'?0xd2ad82:0xe9a232;
           const z=-2.1-.41*rand();
           tri([x-.13,0,z],[x+.09,0,z],[x+.27,h,z],c,1,.079);
           rock(x+.23,h,z,.074,.18,.079,feature==='rushes'?earth:amber,5);
         });break;
       case 'ladder':case 'rope':case 'brick':
         repeat(5,(x,i)=>{
           const h=feature==='rope'?3.27:feature==='brick'?2.32:3.72;
           for(const sign of [-1,1])pillar(x+.39*sign,.01,-2.24,.046,h,.043,feature==='rope'?amber:earth,.17);
           for(let j=0;j<9;j++)slab(x+j*.019,j*h/9,-2.24,.91,.06,.07,feature==='brick'?0x874624:0xcc9155);
         });break;
       case 'clay':case 'city':case 'fort':case 'street':
         repeat(18,(x,i)=>{
           if(feature==='clay')for(let j=0;j<3;j++)slab(x+.17*(j%2),.235+j*.47,-2.44,1.64,.44,.7,j%2?0xaf502c:0xcf6331);
           else distant(x,feature==='fort'?2.64+(i%5===0?1.33:0):.75+rand()*1.52,-5.24,feature==='street'?0x9f6949:0xc88b64);
         });break;
       case 'lamp':case 'incense':case 'oil':case 'meal':
         repeat(7,(x,i)=>{
           const z=-2.35;
           if(feature==='meal'||feature==='oil'){
             slab(x,.36,z,1.85,.73,.85,earth);
             jar(x-.37,.77,z,i%2?0x973c25:0xe98132);
             for(let j=0;j<3;j++)rock(x+.33,.82+.106*j,z,.31,.11,.28,0xf6ba45);
           }else{
             pillar(x,0,z,.25,1.47,.084,0xa67535);
             pillar(x,1.37,z,.15,.21,.36,0xf6ac36);
             tri([x-.12,1.58,z],[x+.14,1.58,z],[x+.06,2.04,z],amber,1,.079);
           }
         });break;
       case 'hall':case 'portico':case 'pillars':case 'lotus':case 'egypt':
         repeat(feature==='hall'?10:7,(x,i)=>{
           const z=-3.19,h=feature==='portico'?4.56:3.76;
           const c=feature==='egypt'?0x148789:feature==='lotus'?0x234679:feature==='hall'?0xa26149:0xe9c397;
           pillar(x,0,z,.282,h,.217,c);
           for(const y of [.17,.41,h-.49,h-.31])pillar(x,y,z,.331,.12,.336,amber);
           pillar(x,h-.23,z,.311,.38,.59,feature==='pillars'?amber:c);
           slab(x,h+.27,z,feature==='hall'?3:4.32,.32,1.27,0xc68853);
         });break;
       case 'weave':case 'court':
         repeat(7,(x,i)=>{
           for(let j=0;j<9;j++){
             const c=j===0||j===8?amber:feature==='weave'?[0x6b327a,0xbc3046,0x22418c][i%3]:0x95324f;
             slab(x+j*.18-.72,2.78,-3.05,.19,3-.25*Math.cos(.78*j),.12,c);
           }
           slab(x,4.3,-3,2.34,.107,.18,amber);
           for(const side of [-1,1])pillar(x+side*1.01,0,-3,.052,4.38,.052,earth);
         });break;
       case 'lake':
         for(let j=0;j<19;j++){
           const z=-6+j*.17,y=1.87-j*.097;
           slab(0,y,z,32,.16,.21,j%2?0x48b6c1:0x45a9b9);
           repeat(9,x=>tri([x,y+.11,z],[x+.88,y+.09,z],[x+.64,y+.13,z+.07],0xb8ebe4,1,.05));
         }break;
     }
   }
   // Continue the visual language of the course in the actor close-ups.
   // Everything stays behind the action line except flat foreground water.
   if(eden&&place==='garden'){
     for(const x of [-9,-2,5,12]){
       for(let j=-3;j<=3;j++){
         const h=4.28-1.01*Math.abs(j);
         rock(x+j*.54,h*.38,-5,.85,h*.83,1,j%2?0x436d52:0x5b8d63);
         rock(x+j*.54,h,-5,.83,.37,1.1,0x7ba342);
       }
       for(let k=-6;k<=6;k++){
         const a=x+k*.14,h=4.43-.095*Math.abs(k);
         quad([a,.02,-2.48],[a+.157,.02,-2.48],[a+.157,h,-3.87],[a,h,-3.87],
           [0x1fa1ac,0x7edde0,0x4ec8ba,0xadebd6][(k+6)%4]);
         rock(a,.16,-2.24,.241,.16+rand()*.19,.49,0xc5ffff,6);
         for(let i=0;i<2;i++)tableau(11+k*.016+i*.25+.2,()=>{
           const y=1.59+rand()*.39;
           tri([a,y,-1.97],[a+.062,y,-1.97],[a+.021,y+.62,-1.97],0xe7ffff,1,.02);
         });
       }
     }
     for(let j=0;j<46;j++){
       const x=rand()*30-15,z=-1.81-rand()*.52;
       for(let k=0;k<5;k++)tri([x,.13,z],[x+.21*Math.sin(k*1.25),.36,z+.19*Math.cos(k*1.25)],[x+.13,.16,z+.18],j%2?0xff7884:0xffe086,1,.034);
     }
   }else if(id==='3-2'&&place==='hill'){
     for(let i=0;i<14;i++){
       const x=i*2.5-16,h=1.53+3.87*Math.pow(Math.cos(.53*i+.42),2);
       for(let k=0;k<4;k++){
         const side=.25*(k%2);
         pillar(x+side,h*k*.25-.12,-6.6,1.52-k*.19,h*.28,1.35-k*.19,[0x9b4630,0xb15b38,0xd37939,0xef9957][k],.19,6);
       }
     }
     if(kind==='holyGround'){
       for(let i=0;i<48;i++){
         const x=4.27+rand()*3.62;
         tableau(14+rand(),()=>rock(x,rand()*1.42,-1.34,.033,.053,.025,0xffdb75,5));
       }
     }
   }else if(royal&&id==='5-7'){
     for(let j=-4;j<=4;j++){
       const x=j*4.15;
       for(const side of [-1,1]){
         for(let k=0;k<6;k++){
           const top=x+side*(.11+.18*k),bottom=x+side*(.43+.14*k);
           const y=.42+.25*Math.abs(k-2);
           quad([bottom,y,-3.51],[bottom+side*.16,y+.054,-3.51],[top+side*.211,6.34,-3.55],[top,6.34,-3.55],
             k===5?0xfbc457:k%2?0xa41b54:0x762053);
           tri([bottom,y,-3.46],[bottom+side*.15,y,-3.46],[bottom+side*.074,y-.19,-3.47],0xffd261);
         }
         for(let k=0;k<3;k++)slab(x+.56*side,2.35+k*.1,-3.41,.78,.055,.11,0xffbb41);
       }
       for(const v of [.39,.56,2.48,2.67])pillar(x,v,-3.95,.477,.083,.475,0xffb445);
       for(let k=0;k<6;k++){
         const a=k*1.047;
         rock(x+.392*Math.sin(a),.63,-3.95+.392*Math.cos(a),.086,.123,.074,0x1ed3b4,6);
       }
     }
   }else if(id==='7-4'&&place==='night'){
     // Gethsemane. The city beyond the olive trees is quiet and lit by oil lamps.
     for(let j=-10;j<=10;j++){
       const x=j*1.68,h=.77+rand()*2.56;
       slab(x,h*.5,-8.46,1.66,h,1.8,0x574669);
       slab(x,h,-8.46,1.81,.13,1.96,0x8e7491);
       for(const side of [-1,1]){
         slab(x+.36*side,h-.41,-7.51,.18,.39,.06,j%3?0xffdc8c:0xd6823e);
       }
     }
     for(let i=-8;i<=8;i++){
       const x=i*1.85;
       slab(x,.39,-5.91,1.83,.79,.93,0x604961);
       slab(x,.91,-5.91,.77,.33,.91,0x7a6479);
       if(i%3===0){
         pillar(x,0,-2.32,.11,1.48,.091,0x895032);
         pillar(x,1.38,-2.32,.22,.19,.32,0xbf7928);
         for(const d of [-1,0,1])tri([x-.15,1.56,-2.32],[x+.16,1.56,-2.32],[x+.16*d,2.21-.33*Math.abs(d),-2.31],d?0xfc8c29:0xffdc8c,1,.041);
       }
     }
   }else if(id==='8-10'&&place==='night'){
     for(let j=0;j<20;j++){
       const h=2.57-j*.129,z=-8.6+j*.32;
       slab(0,h,z,34,.17,.21,j%3?0x18567c:0x22789a);
       for(let i=0;i<18;i++){
         const x=rand()*32-16;
         tri([x,h+.103,z+.122],[x+rand()*.93,h+.128,z+.122],[x+.14,h+.099,z+.23],i%4?0x6aaec3:0xffdc8c,.97,.11);
       }
     }
     for(const x of [-12,-4,5,13])for(let i=0;i<6;i++){
       const h=rand()*1.51+.52;
       rock(x+i*.35,h*.44,-2.72,1.02,h,.79,0x344664,6);
     }
   }
   const geo=new T.BufferGeometry();
   for(const [key,a,n] of [['position',verts,3],['color',tones,3],['wind',motion,1],['company',cues,1]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
   const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   const response={value:0};
   paint.userData.response=response;
   paint.onBeforeCompile=shader=>{
     shader.uniforms.sqResponse=response;
     shader.uniforms.sqCurtain=time;
     shader.vertexShader='attribute float wind,company; uniform float sqCurtain,sqResponse;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed.x+=wind*sin(sqCurtain*1.8+position.x*1.4);
       transformed.y+=wind*.5*sin(sqCurtain*2.4+position.z);
       float t=sqCurtain;
       if(company>=16.){
         transformed.y-=mod(t*4.6+company*29.,8.);
         if(transformed.y<0.)transformed.y+=8.;
       }else if(company>=14.){
         transformed.y+=1.48*fract(t*.61+company*3.12);
         transformed.x+=.14*sin(company+t*4.);
       }else if(company>=11.){
         transformed.y+=1.3-2.6*fract(.84*t+company*1.92);
       }else if(company>=9.){
         float rout=smoothstep(.51,1.4,sqResponse);
         transformed.x+=position.x>0.?rout*1.87:0.;
         transformed.y+=sin(t*3.+company*38.)*.036*position.y;
         transformed.y+=position.x<0.?rout*.35*abs(sin(t*9.+company*17.)):0.;
       }else if(company>=6.){
         transformed.x+=.54*sin(t*.78+company*6.);
         transformed.y+=.048*abs(sin(t*5.+company*48.));
       }else if(company>=3.){
         transformed.xy+=vec2(.68*sin(t*1.6+company*17.),.34*cos(t*2.2+company*6.));
       }`);
   };
   scenery=new T.Mesh(geo,paint);stage.add(scenery);
   const shadows=new T.PlaneGeometry(1,1);shadows.rotateX(-Math.PI/2);
   const contact=new T.ShaderMaterial({depthWrite:false,transparent:true,vertexShader:`
     varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 v;void main(){float k=max(0.,1.-4.*dot(v-.5,v-.5));gl_FragColor=vec4(.105,.059,.134,k*k*.57);}`});
   footlights=new T.InstancedMesh(shadows,contact,64);footlights.frustumCulled=false;footlights.renderOrder=-1;stage.add(footlights);
 }
 const shadowPoint=new T.Vector3(),shadowTransform=new T.Matrix4();
 function updateStageArt(){
   if(passage){
     const t=S.gentleMotion?3:age;
     passage.material.uniforms.elapsed.value=t;
     const part=set.meter||0;
     passage.material.uniforms.opening.value=part;
     passage.position.y=1.7+2.61*part;
   }
   if(shafts)shafts.material.uniforms.tick.value=S.gentleMotion?3:age;
   if(scenery)scenery.material.userData.response.value=S.gentleMotion?0:success||0;
   if(!S.gentleMotion)for(const a of wildlife){
     a.model.getWorldPosition(shadowPoint);
     const delta=a.last==null?0:Math.min(.2,Math.abs(shadowPoint.x-a.last));
     a.last=shadowPoint.x;a.phase+=delta*4.6;
     const walking=Math.min(1,delta*34);
     for(const leg of a.legs)leg.rotation.x=.5*walking*Math.sin(a.phase+leg.userData.phase);
     if(a.head){
       a.head.rotation.y=.18*Math.sin(1.6*age+a.phase);
       a.head.rotation.x=.04*Math.sin(age*3+a.phase)+.36*(1-walking)*Math.max(0,Math.sin(age*1.31+a.phase));
       api.followNeck?.(a.model,a.head);
     }
   }
   if(line.place==='street')for(let i=0;i<7;i++){
     const bystander=cast.get('crowd'+i);
     if(!bystander)continue;
     const lead=people[0]?.x??0;
     api.posePerson(bystander,{at:S.gentleMotion?0:age,turn:Math.tanh(lead-bystander.position.x)*.38,
       expression:line.place==='street'&&S.level.solemn?'worry':'listen',headPitch:i===2?-.21:.03});
   }
   if(!skyPlane)return;
   skyPlane.material.uniforms.clock.value=S.gentleMotion?0:age;
   let n=0;
   for(const actor of cast.values()){
     if(!actor.visible||n===64)continue;
     let node=actor.parent;
     while(node&&node!==stage&&node.visible)node=node.parent;
     if(node!==stage)continue;
     actor.getWorldPosition(shadowPoint);
     const {x,y,z}=shadowPoint;
     if(y<-.4||y>1.2||Math.abs(z)>2.4)continue;
     const size=1/(1+.62*Math.abs(y));
     shadowTransform.makeScale(1.89*size,1,1.05*size);shadowTransform.setPosition(x+.12,.058,z+.08);
     footlights.setMatrixAt(n++,shadowTransform);
   }
   footlights.count=n;footlights.instanceMatrix.needsUpdate=true;
 }
 function layout(){
   clearStageArt();
   if(stage)scene.remove(stage);
   stage=group(0,0,0,scene);
   const {place,object}=line;
   helpers=[];
   const team=S.players.filter(available);
   if(!team.length)team.push(S.players.find(p=>p.joined));
   const chosen=requestedSlot;
   requestedSlot=null;
   if(chosen!==null)leadSlot=chosen;
   const seat=team.findIndex(p=>p.slot===leadSlot);
   if(seat>0&&kind!=='pages')team.push(...team.splice(0,seat));
   // In the live chapter the child who walked out of prison stays Peter.
   // A deliberate pass still wins, and solo alternates between both roles.
   if((kind==='voiceAtGate'||kind==='quietHand')&&leadSlot==null&&team.length>1){
     const peter=team.findIndex(p=>p.storyName==='Peter');
     if(peter>=0)team.splice(kind==='voiceAtGate'?1:0,0,team.splice(peter,1)[0]);
   }
   if((kind==='fieldWelcome'||kind==='handfuls')&&leadSlot==null&&team.length>1){
     const ruth=team.findIndex(p=>p.storyName==='Ruth');
     if(ruth>=0)team.splice(kind==='fieldWelcome'?1:0,0,team.splice(ruth,1)[0]);
   }
   if(kind==='whichScroll'&&chosen===null&&team.length>1)[team[0],team[1]]=[team[1],team[0]];
   if(kind==='egyptStay'&&leadSlot==null&&team.length>1)[team[0],team[1]]=[team[1],team[0]];
   if((kind==='upstairs'||kind==='homecoming')&&motherSlot!=null){
     const mother=team.findIndex(p=>p.slot===motherSlot);
     if(mother>1)team.splice(1,0,team.splice(mother,1)[0]);
   }
   if(kind==='mercy'&&returningAbigail!=null){
     const previous=team.findIndex(p=>p.slot===returningAbigail);
     if(previous>1)team.splice(1,0,team.splice(previous,1)[0]);
   }
   if(kind==='eldersOfIsrael'&&returningMoses!=null){
     const previous=team.findIndex(p=>p.slot===returningMoses);
     if(previous>1)team.splice(1,0,team.splice(previous,1)[0]);
   }
   leadSlot=kind==='path'&&script.steps[index+1]?.kind==='weep'&&team[0].slot===maryRun?maryRun:(prophetSlot??hostSlot);
   if(kind==='weep')maryRun=null;

   const roles=rolesFor(S.level.id,line,line.originalIndex??index,team.length);
   const dark=['dark','night','cave','calvary'].includes(place)||S.level.id==='1-2'&&index>=2,sea=['sea','river','ark'].includes(place),green=['garden','field','river','dawn','tomb'].includes(place);
   sky=dark?0x26304d:place==='dawn'?0xffd7a8:place==='tomb'?0xc79280:0x9adce9;
   scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,34,60);
   const fill=scene.children[0];
   fill.intensity=dark?.85:.91;
   fill.color.setHex(dark?0xb5bfe7:place==='dawn'?0xffe7ca:0xfff7ee);
   fill.groundColor.setHex(dark?0x99647a:green?0xadc095:0xe6ad8a);
   sun.color.setHex(place==='dawn'?0xffce86:dark?0xffcca9:0xffecc3);
   sun.intensity=dark?.47:1.05;
   const judgment=S.level.id==='8-13',holyCity=S.level.id==='8-9'||judgment;
   // Keep custom sky transitions, blackout and vision sequences intact.
   const illustrated=place==='ark'&&S.level.id==='1-3'||!holyCity&&!['cave','veil','ark','sea','river'].includes(place)&&!(place==='palace'&&S.level.id==='7-3')&&!['soundingsFish','calm','handsAtSunset','darkDays','thirdDay','standFar','nightWarning','egyptReturn','voiceAtGate','quietHand','chains'].includes(kind);

   if(illustrated)buildStageArt(place,dark,sea,green);
   if(place==='ark'&&S.level.id==='1-3'&&api.animalMesh){
     for(const x of [-4.1,-2.8]){
       const pen=group(x,.046,-1.9);
       animal(pen,'sheep');
       pen.scale.setScalar(.82);pen.rotation.y=2.16;
     }
   }
   if(S.level.id==='3-4'&&place==='sea'&&kind==='walk')crossing();
   if(illustrated&&!dark&&['dawn','garden','palace','field','hill'].includes(place)&&!S.gentleMotion)
     lightVeil(place==='dawn',place==='palace');
   if(!illustrated&&!holyCity&&kind!=='calm'&&kind!=='handsAtSunset'&&kind!=='darkDays'&&kind!=='soundingsFish')oval(-7,5,-12,1.1,1.1,1,0xffebbc);
   if(!illustrated&&dark&&!judgment&&kind!=='darkDays')for(let i=0;i<48;i++)oval((i*13.8%31)-15,3+(i*1.78%8),-14,.055,.055,.055,white);
   if(!illustrated&&!holyCity&&place!=='palace')for(let i=-4;i<=4;i++)oval(i*5,-2,-10,6,4+Math.sin(8*i)*1.4,4,kind==='soundingsFish'?0x0e5369:dark?0x433e53:green?0x6f945d:0xc2956c);
   ground=kind==='soundingsFish'?0x12516b:dark?0x685664:green?0x87a855:0xd6a36d;
   box(0,-2,0,36,3.95,14,passage?0xc4945a:sea?0x3587ae:ground);
   if(place==='ark'&&S.level.id==='1-4')box(-8,-.43,.3,10,.85,4.6,wood);
   else if(!['surf','rightNet','soundingsFish','riverJoy'].includes(kind))box(0,-.43,.3,29,.85,4.6,passage?0xdca66c:sea||place==='palace'?0xbd8556:dark?0x92756d:0xe6be82);
   for(let i=-12;i<=12;i++){
     if(passage){oval(i,.035,2.06+.18*Math.sin(i*7),.21,.09,.14,i%3?0xb08254:0x91623c);continue;}
     if(sea)box(i,-.05,3.1+(i*7%3)*.3,.87,.05,.08,0x9adcef);
     if(judgment||['surf','rightNet','soundingsFish','riverJoy'].includes(kind))continue;
     if(place==='ark'&&S.level.id==='1-4'&&i>-3)continue;
     if(sea||place==='palace')box(i,-.005,.3,.035,.05,4.6,wood);
     else oval(i,.04,2.35+.25*Math.sin(i*7),.23,.12,.15,i%3?ground:leaf);
   }
   if(S.level.id==='7-3'&&place==='palace'){
     // Keep one recognizable room from the first basin through Judas' exit.
     scene.background.setHex(0x233458);
     sun.intensity=.78;
     box(0,2.95,-5.2,26,6,.26,0x714735);
     for(let n=-2;n<=2;n++){
       const x=n*4.65;
       box(x,3.7,-4.79,2.15,2.36,.18,0x20385b);
       for(let k=-1;k<=1;k++){
         oval(x+k*.49,3.91+Math.sin(k+n)*.44,-4.6,.048,.05,.05,white);
         box(x+k*1.22,3.7,-4.54,.13,2.64,.16,0xb47946);
       }
       box(x,2.44,-4.47,2.67,.19,.6,0xe7ae6b);
       box(x,4.98,-4.54,2.68,.19,.36,wood);
       post(x+2.32,2.75,-4.12,.22,5.5,wood);
       oval(x,2.66,-4.13,.33,.14,.27,0xd18a33);
       oval(x,2.91,-4.14,.097,.21,.1,gold);
     }
     for(const side of [-1,1]){
       const x=side*4.3;
       box(x,0,-.05,5,.05,3.9,0x893344);
       for(const h of [-1.72,-1.47,1.47,1.72])box(x,.038,h,5,.024,.096,0xd5ac62);
     }
     for(let n=0;n<5;n++){
       const x=-7+n*2.65;
       const disciple=person('seat'+n,x,0,-2.98,[0x78609a,0x9c5830,0x2f6b6e,0x35614a,0x994a42][n],false,.9);
       disciple.rotation.y=x>0?-.6:.6;
       if(kind!=='pass'&&kind!=='basin')draw('table',x,0,-2.2);
       draw('bread',x,.81,-2.2).scale.setScalar(.57);
     }
   }else if(!(illustrated&&place==='palace')&&['palace','town','street','veil'].includes(place)){
     for(let i=-3;i<=3;i++){
       if(kind==='jerichoWelcome'&&i>=0&&i<=2||kind==='payBack'&&i===1)continue;
       const x=i*4.8,h=3+Math.abs(i%3)*1.12;
       if(place==='palace'||place==='veil'){
         post(x,2.8,-4,.49,6,white);
         if(place==='palace'){
           post(x,.24,-4,.69,.55,0x955032);post(x,.58,-4,.61,.16,gold);
           post(x,5.29,-4,.58,.24,0x653244);post(x,5.14,-4,.53,.08,gold);
         }
         box(x,5.67,-4,1.42,.47,1.42,gold);box(x,6.2,-4,4.8,.6,1.7,0xe2bc84);
       }else{
         dressSet(box(x,h/2,-5,4.62,h,4,0xd19c69),i%2?'clay':'ocean');box(x,h,-5,4.8,.22,4.1,0xffdfa0);
         dressSet(box(x,1,-2.95,1.4,2,.1,wood),'door');box(x,2.3,-2.6,2.3,.14,1.1,i%2?0xae3a44:0x278583).rotation.x=.2;
       }
     }
   }
   stageArt(place,dark,sea,green,holyCity,illustrated);
   if(!illustrated&&!holyCity&&!['thirdDay','standFar','nightWarning','egyptReturn','voiceAtGate','quietHand','chains'].includes(kind)&&(green||place==='night'))for(const x of [-8,-4,1,8])tree(x,-4);
   if(place==='tomb'||place==='dawn'&&['7-4','7-5'].includes(S.level.id)){
     if(!illustrated){oval(5,1,-3,4,3.6,2,0xab8b6a);oval(5,1,-1.5,1.29,1.92,.64,black);}
     box(-2,.46,-2,6,.95,.55,0xccab80);if(!illustrated)tree(-3,-2);
     if(object!=='stone'&&kind!=='weep')draw('stone',8,0,-.6);
   }
   if(place==='street')for(let i=0;i<7;i++){
     const citizen=person('crowd'+i,i*2.55-8,0,-1.8,[0x99603e,0x306d72,0x715188,0x983346,0x35668f,0x447352,0x954126][i],i%2===0,[.87,.93,.67,.88,1,.76,.91][i]);
     citizen.rotation.y=i<3?.71:-.68;
   }
   if(place==='cave')for(let i=-4;i<=4;i++)oval(i*3,1,-4,2.6,3+Math.cos(i),2,0x51434b);
   if(place==='ark'&&!illustrated&&S.level.id!=='1-4'){box(0,1,-3,22,2,1,wood);for(let i=-4;i<=4;i++)post(i*2.4,1,-2.5,.14,2.4,0x522e21);}
   if(place==='field')for(let i=-3;i<=3;i++)draw('grain',i*3,.02,-3);
   goal=kind==='sling'?-3:kind==='carry'||kind==='release'||kind==='cross'||kind==='seal'?-5:5;
   if(kind==='climb')for(let i=0;i<5;i++){
     const step=box(i*2-3,.19*(i+1),0,2,.38*(i+1),4,illustrated&&place==='calvary'?0x7d5651:0xae835e);
     dressSet(step,'clay');
   }
   if(kind==='run')for(const x of [-2.5,2.5])box(x,.3,.25,.5,.6,4,wood);
   prop=draw(object,kind==='sling'?5:kind==='cross'?-1:kind==='seal'||place==='dawn'&&object==='stone'?8:goal,kind==='climb'?1.9:0,-.8);
   if(kind==='spring'){
     box(0,.018,1.94,30,.036,1.38,0x3c9cbb);
     for(let j=0;j<30;j++)box(j-15,.045,1.62+j%3*.31,.56,.02,.055,0x95f3ec);
     special=Array.from({length:14},(_,i)=>{
       const g=group(i-7,0,1.12);g.scale.setScalar(.01);
       post(0,.26,0,.04,.52,leaf,g);
       for(let k=0;k<5;k++)oval(.13*Math.sin(k*1.257),.55+.13*Math.cos(k*1.257),0,.106,.106,.09,i%2?white:0xeb7fa1,g);
       oval(0,.55,.06,.09,.09,.09,gold,g);return g;
     });
   }
   if(kind==='listen')for(let i=0;i<7;i++)oval(5+Math.sin(i*2)*1.05,2.93+.56*Math.cos(i*2),.13,.16,.2,.16,0xc54728);
   // A played part replaces the matching scenery actor.
   if((object==='queen'&&roles.includes('Pharaoh’s daughter'))||
      (object==='captain'&&roles.includes('David'))||
      (object==='elder'&&(roles.includes('Eli')||roles.includes('Ethiopian official')))){
     prop.visible=false;
   }
   if(object==='family'&&['3-1','4-1','5-1','5-5'].includes(S.level.id)){
     const represented={'3-1':['Moses’ mother'],'4-1':['Ruth'],'5-1':['Widow','Son'],'5-5':['Meshach','Abed-nego']}[S.level.id];
     prop.children.forEach((actor,i)=>{actor.visible=!!represented[i]&&!roles.includes(represented[i]);});
   }
   if(kind==='meet'&&team.length===1){
     special=person('Adam',6,0,.3,0x2873b6);
     special.rotation.y=-1.23;
   }
   if(kind==='seal')goal=8;
   if(kind==='carry')prop.scale.setScalar(.9);
   if(kind==='cross'){
    carried=group(-5,1.34,0);box(0,0,0,6.8,.24,.26,wood,carried);box(1.65,0,0,.33,.26,3.9,wood,carried);
    for(let i of [-1,1])box(i*.63,0,0,.072,.27,.29,0xd29457,carried);
    carried.position.set(-3,1.34,-1.28);
    for(let i=0;i<4;i++)box(0,.13,-.09+.06*i,6.6,.008,.013,i%2?0xb78048:0x613722,carried);
    for(let i=-3;i<=3;i++){
      const x=i*3.4;
      for(const d of [-1,1])box(x+d*.97,3.07,-2.91,.55,.76,.1,0x714332);
      for(let j=0;j<3;j++)box(x,1.35+j*.35,-2.94,2.9,.025,.04,0xb58b61);
    }
   }
   if(kind==='seek'){
     for(const x of [-3,1])draw('rock',x,0,-.8);
     goal=[-3,1,5][index%3];prop.position.x=goal;
     if(goal!==5)draw('rock',5,0,-.8);
   }
   if(kind==='row'){carried=draw('boat',-6,0,.45);carried.scale.set(1.5,.75,1);carried.children[1].visible=carried.children[2].visible=false;}
   if(kind==='net'){special=group(5,0,2);for(let i=-3;i<=3;i++){box(i*.43,.54,0,.04,1.1,.06,white,special);box(0,.54+i*.17,0,2.6,.038,.05,white,special);}}
   if(kind==='sling'){
     special=oval(-3,1,0,.16,.16,.16,0x968775);
     // Keep the helmet and shield aligned with their wearer as he faces David.
     prop.rotation.order='YXZ';prop.rotation.y=-.87;
     const giant=cast.get('giant');if(giant)giant.rotation.y=0;
   }
   if(kind==='lift')special=draw(object==='bed'?'cloth':'bowl',5,0,.36);
   if(kind==='mark')special=group(5,0,.25);
   if(kind==='build')special=group(5,0,.75);
   focus=group(goal,0,0);
   const ring=mesh('ring',()=>new T.TorusGeometry(.82,.065,8,32),gold,0,.07,0,focus);ring.rotation.x=Math.PI/2;
   people=team.map((p,i)=>makeActor(p,i,roles[i],team.length));
 }
 function makeActor(p,i,role,count){
    let m;
    if(role){
      const id='part:'+i+':'+role;
      if(!cast.has(id)){
        const nazareth=S.level.id[0]==='6'&&(role==='Joseph'||role==='Mary');
        const {robe,scarf,look}=costume(nazareth?role+' of Nazareth':role==='Saul'&&S.level.id==='8-4'?'Saul of Tarsus':role,i);
        if(role==='Samuel'&&S.level.id==='4-2'||role==='Boy'&&S.level.id==='6-5'){look.age='child';look.beard=false;}
        const youngIsaac=role==='Isaac'&&S.level.id==='2-4';
        if(youngIsaac)look.beard=false;
        const actor=api.storyPerson(robe,scarf,role==='Zacchaeus'?.8:youngIsaac?.78:.97,{...look,witness:role,register:false});
        actor.name=role;cast.set(id,actor);
      }
      m=cast.get(id);stage.add(m);m.position.set(-7-i,0,i%2?-.59:.59);
    }else{
      const id='helper'+p.slot;
      if(!cast.has(id)){
        const hero=window.SQ._playerMesh(p.roleIdx);
        hero.shadow.geometry.dispose();
        cast.set(id,hero.group);
      }
      m=cast.get(id);stage.add(m);m.position.set(-7-i,0,i%2?-.59:.59);
    }
    // Reused actors must get up after sleeping and straighten after carrying.
    m.rotation.set(0,0,0);
    if(m.userData.storyActor)m.userData.storyActor.body.rotation.x=0;
    const shadow=oval(0,.035,0,.52,.025,.31,0x624634);
    const band=box(0,2.26,0,.47,.105,.1,seatColors[p.slot]);band.visible=S.players.filter(p=>p.joined).length>1;
    const arms=m.userData.storyActor?.arms||['armL','armR'].map(id=>m.getObjectByName(id)).filter(Boolean);
    return {p,m,role,arms,shadow,band,x:kind==='meet'&&count>1?(i===0?4:-4-i): -7-i*.98,v:0,h:0};
 }
 // Optional two-shot openings. Input cuts immediately to the wide, playable view.
 function directCast(q){
   const id=S.level.id;
   const dialogue=(script===scripts[id]||line.originalIndex!=null)&&exchanges[id+'/'+(line.originalIndex??index)];
   if(dialogue){
     const [name,robe,opening,reply]=dialogue;
     if(line.object==='king')prop.visible=false;
     const actor=person('court-'+name,3.25,0,-1.44,robe,false,1.16);
     actor.name=name;
     const hat=group(3.25,2.03,-1.44);
     post(0,0,0,.42,.19,name==='Haman'?robe:gold,hat);
     if(name==='Pharaoh'){
       for(const s of [-1,1])for(let j=0;j<5;j++)box(s*.39,-j*.116,0,.19,.115,.5,j%2?robe:gold,hat);
     }else if(name==='Haman')oval(0,.15,0,.48,.24,.46,robe,hat);
     else for(let i=-2;i<=2;i++)box(.16*i,.13,.28,.085,i%2?.24:.39,.12,gold,hat);
     q.opponent=actor;
     q.exchange={name,opening,reply,openVoice:name==='Pharaoh'?'Aaron':name==='Saul'?'Narrator':name==='Nebuchadnezzar'?'Herald':name,
       replyVoice:name==='Pharaoh'?name:line.role};
   }
   if(q.opponent){
     q.motion.push(t=>{
       const turn=t<2.1&&!q.exchange?.replied&&(!q.exchange||q.exchange.openVoice===q.exchange.name);
       const answering=q.exchange?.replied&&age-q.exchange.replyAt<1.9&&q.exchange.replyVoice===q.exchange.name;
       api.posePerson(q.opponent,{dt:q.delta,talking:turn||answering,headPitch:turn||answering?-.1:.08,expression:'worry'});

     });
   }
   // Repeated landmarks make the echoes between chapters visible.
   if((id==='1-1'&&kind==='walk')||kind==='gardenHome'){
     for(const side of [-1,1]){
       const pair=draw('sheep',side*4,0,-2);
       draw('lamb',side*5.3,0,-1.3).scale.setScalar(.71);
       if(kind==='gardenHome')pair.rotation.y=side>0?Math.PI:0;
     }
   }
   if(kind==='gardenHome'){
     box(0,.018,1.94,30,.036,1.38,0x3c9cbb);
     for(let j=0;j<30;j++)box(j-15,.045,1.62+j%3*.31,.56,.02,.055,0x95f3ec);
     const gates=[-1,1].map(d=>box(d*2.4,2.3,-2,2,4.6,.32,gold));
     q.motion.push(()=>gates.forEach((m,i)=>m.position.x=(i?1:-1)*(2.4+(S.gentleMotion?4:Math.min(4,age)))));
   }
   if(id==='1-2'&&kind==='run'){
     for(const d of [-1,1]){
       const blade=box(0,2.2,-1,.16,3,.14,0xf89c42);
       q.motion.push(t=>blade.rotation.z=d*(.57+.23*Math.sin(2*t)));
     }
   }
   if(id==='2-2'&&kind==='carry'){
     const son=people.find(a=>a.role==='Isaac');
     if(!son)person('Isaac',-3,0,-1,0x278594,false,.79);
   }
   if(kind==='tentDoor'||kind==='isaacBorn'){
     for(const a of people)if(['Sarah','Abraham'].includes(a.role)){
       const scarf=oval(0,0,0,.44,.09,.42,0xf2e6ce);
       q.motion.push(()=>scarf.position.set(a.x,1.64,a.m.position.z));
     }
   }
   if(id==='3-3'&&kind==='midnight'){
     const windowLight=box(4,2,-3,1.4,1.7,.2,0xffdd93);
     q.motion.push(()=>windowLight.visible=!q.turn);
   }
   if(id==='3-9'&&kind==='walk'){
     for(const x of [-6,6]){post(x,2.55,-2,.58,5,0xb98752);box(x,5,-2,1.6,.4,1.6,gold);}
   }
   if(id==='4-3'&&kind==='weighArmor'){
     const flock=draw('sheep',-6,0,-2.3);flock.scale.setScalar(.72);
   }
   if(id==='4-4'&&(kind==='robeProof'||kind==='spareSaul')){
     const hem=group(0,0,0);
     box(0,0,0,.78,.42,.05,0x602864,hem);box(0,-.15,.04,.78,.08,.06,gold,hem);
     q.motion.push(()=>hem.position.set(people[0].x+.57,kind==='robeProof'&&q.turn?1.63:.85,1));
   }
   if(id==='4-6'&&['build','procession','prayerCourt'].includes(kind)){
     for(let i=0;i<5;i++){
       const x=i*2.3-5;
       box(x,.39,-3,2.24,.78,1,0xe5be87);box(x,.41,-2.47,.28,.26,.06,wood).rotation.z=.785;
     }
   }
   if(id==='5-1'&&['provision','upstairs','homecoming'].includes(kind)){
     draw('table',-5,0,-2.6);
     const bowl=draw('bowl',-5,1.06,-2.2);
     q.motion.push(()=>bowl.visible=kind==='provision'||kind==='homecoming'&&q.turn>0);
   }
   if(kind==='cityView'||kind==='secondCall'){
     const child=person('ninevehChild',-4,0,-1.2,0x117977,true,.64);
     person('ninevehParent',-5,0,-1.1,0x743b5b,true);
     q.motion.push(t=>child.rotation.y=.53*Math.sin(t));
   }
   if(id==='5-5'&&kind==='walk'){
     for(let i=0;i<3;i++)oval(3+i*1.25,2.94,-2,.23,.23,.23,[gold,0x7ec5ec,0xcf8e86][i]);
   }
   if(id==='5-6'&&['doors','rescue'].includes(kind)){
     const light=kind==='rescue'?0xffdf97:0x94c0dc;
     for(const d of [-1,1])box(-5+d*.59,3,-3,.98,1.95,.17,light);
   }
   if(id==='5-7'&&['mark','horseParade'].includes(kind)){
     draw('house',-5,0,-3);
     person('palaceNeighbor',-5,0,-1.8,0x784257,true);
   }
   if(id==='6-4'&&kind==='path'){
     for(const x of [-5,2]){draw('boat',x,0,-2);for(let i=0;i<4;i++)draw('fish',x+i*.37-.65,1.16,-2).scale.setScalar(.45);}
   }
   if(id==='6-6'&&kind==='calm'){
     const glow=oval(5,3.7,-5,1,1,.84,0xffdd96);
     const dawn=new T.Color(0xefab88);
     q.motion.push(()=>{
       const t=Math.min(1,age/4);
       glow.position.y=3.7+(S.gentleMotion?1.1:t*1.1);
       scene.background.setHex(0x233e63).lerp(dawn,t);
       scene.fog.color.copy(scene.background);sun.intensity=.59+.4*t;
     });
   }
   if(id==='7-1'&&kind==='walk'){
     person('questioner',-4,0,-1,0x365974);
   }
   if(id==='7-4'&&line.action==='Hear Pilate’s decision'){
     // An illustration of the passage, outside the court.
     const mark=group(-6,3,-2);
     box(0,0,0,2.25,1.88,.12,0xecc289,mark);
     const lamb=draw('lamb',0,-.51,.31);mark.add(lamb);lamb.scale.setScalar(.63);
   }
   if((id==='7-4'&&kind==='seal')||(id==='7-5'&&kind==='voice')){
     tree(-5,-3);
     for(let j=0;j<4;j++)oval(-5+.3*j,.34,-1.44,.18,.29,.18,0xa85476);
   }
   if(kind==='breakfast'||kind==='charcoal'){
     for(let j=0;j<8;j++)oval(-2+Math.sin(j)*.81,.19,-1.92+Math.cos(j)*.75,.22,.2,.22,0x42373c);
   }
   if(kind==='tongues'||kind==='hearing'||kind==='palmsVision'){
     const rows=[...cast].filter(([name])=>name.startsWith('choir'+kind)).map(([,a])=>a);
     q.motion.push(t=>rows.forEach((a,j)=>{
       if(kind==='tongues')a.rotation.y=(j<4?1:-1)*(q.turn?.96:.07);
       if(kind==='hearing')a.position.y=q.turn||j<t*3?0:Math.abs(Math.sin(t*4+j))*.36;
       if(kind==='palmsVision')a.visible=q.turn>0||Math.abs(j-6)<=age*1.8;
     }));
   }
   if(id==='8-8'&&kind==='surf'){
     const arrivals=Array.from({length:5},(_,j)=>person('arrival'+j,5+j*.85,0,-1.85,[0x915738,0x2d7771][j%2],false,.8));
     q.motion.push(()=>arrivals.forEach((m,i)=>m.visible=Math.max(...people.map(a=>a.x))>i*2-4));
   }
   if(id==='2-3'&&['slide','raise'].includes(kind)){
     for(const d of [-1,1])tree(d*7,-3);
   }
   if(id==='3-1'&&kind==='lookout'){
     const reed=box(9,3,-1,.15,6,.13,leaf);
     q.motion.push(t=>reed.rotation.z=.08*Math.sin(t*3));
   }
   if(kind==='oath'&&id==='3-8')box(5,1.4,-.36,.15,2.8,.11,0xda2325);
   if(id==='4-2'&&kind==='call')q.pathHelp=null;
   if(id==='6-3'&&kind==='carry'){
     const crowd=Array.from({length:6},(_,j)=>person('doorway'+j,(j%2?1:-1)*(.6+Math.floor(j/2)*1.1),0,-1.24,0x517894,j%2===0));
     q.motion.push(()=>crowd.forEach((m,i)=>m.position.x=(i%2?1:-1)*(.6+Math.floor(i/2)*1.1+Math.min(4,age*1.35))));
   }
   if(id==='7-3'&&['wash','betrayal'].includes(kind)){
     q.motion.push(()=>{for(let i=0;i<5;i++){
       const m=cast.get('seat'+i);if(m)m.rotation.y=kind==='betrayal'?(i%2?-1:1):i<3?.84:-.84;
     }});
   }

   // A sibling can mark the path for the lead. Keep private encounters solitary.
   if(people.length>1&&people.some(a=>!a.role||a.role.startsWith('Reader'))&&!q.pads.length&&!q.den&&kind!=='councilReturn'&&kind!=='pages'){
     makePathHelp(q);
   }
 }
 function makePathHelp(q){
     if(kind==='prayer')return;
     q.pathHelp=group(0,0,0);
     for(let i=0;i<5;i++)oval(0,.12,.7,.105,.06,.105,0x7ee2ef,q.pathHelp);
     q.pathHelp.visible=false;
 }
 function replyTo(q){
   if(!q.exchange||q.exchange.replied)return;
   q.exchange.replied=true;q.exchange.replyAt=age;
   $('div').textContent=q.exchange.reply;
   if(Speech.on())Speech.say(q.exchange.reply,q.exchange.replyVoice);
 }
 function support(q,inputs){
   if(!q.pathHelp)return;
   const friend=people.find(a=>a!==people[0]&&inputs[a.p.slot]?.act);
   // A partner can hold the marker for the traveler. It persists long enough
   // for a sibling to walk over. Solo controls and choices are unchanged.
   if(friend&&q.actions&&!q.wait){
     const [x,,,,mode]=q.actions[q.turn]||[];
     if(mode==='relay'&&Math.abs(friend.x+x)<1.55)q.partnerUntil=age+3;
   }
   if((friend||helpers.some(p=>inputs[p.slot]?.guide))&&!q.wait){
     q.litUntil=age+3;
     q.misses=2;
     q.steadyUntil=age+3;
   }
   q.pathHelp.visible=q.litUntil>age&&!q.wait&&!success;
   if(q.pathHelp.visible)q.pathHelp.children.forEach((m,i)=>{
     m.position.x=people[0].x+(goal-people[0].x)*(i+1)/5;
     m.position.y=.14+(S.gentleMotion?0:.09*Math.sin(age*6-i));
   });
 }
 function next(){
  if(index>=0&&script===scripts[S.level.id]&&S.storyRoute&&S.tasks['scene'+index])S.tasks['scene'+index].count=1;
  if(++index===script.steps.length){
    clearStageArt();hud.remove();Speech.stop();
    if(lens){lens.target.dispose();lens.pane.geometry.dispose();lens.pane.material.dispose();lens=null;}
    for(const g of geometries.values())g.dispose();
    for(const m of paints.values())m.dispose();
    for(const tex of sceneryMaps.values())tex.dispose();
    for(const m of cast.values())m.traverse(o=>o.geometry?.dispose());
    S.episode=null;
    if(kind==='meet')S.level.onMeet?.(api);
    done();return;
  }
  line=script.steps[index];kind=line.kind;age=success=work=phase=step=progress=shift=runner=0;special=carried=null;
  layout();stageBeat();stageEncounter(set);directCast(set);if(!set.actions&&kind!=="pages"&&(script===scripts[S.level.id]||line.originalIndex!=null))compose(set);
  $('strong').textContent=line.heading||(script.title?script.title+' · ':'')+(kind==='campCall'?'The workers':line.role)+'   ·   '+(index+1)+' / '+script.steps.length+'   ·   '+script.passage;
  $('div').textContent=set.den&&set.lift?'Darius ordered Daniel lifted out. In our game, his attendants use a wooden lift.':set.exchange?set.exchange.opening:line.text;
  if(!S.level.solemn&&!quietKinds.has(kind)&&kind!=='pages'&&kind!=='midnightSong'&&index===0){
    const motif=melodies[S.level.id[0]];
    motif?.forEach((note,i)=>api.bell?.(set.opponent?2-note:note,i*.16));
  }
  castLabel();
  setHint(line.action);
  if(!S.gentleMotion&&hud.querySelector('header').animate)
    hud.querySelector('header').animate([{opacity:.45,transform:'translateY(-6px)'},{opacity:1,transform:'translateY(0)'}],{duration:235});
  if(Speech.on())read();
 }

 function tick(dt,inputs){
   age+=dt;
   if(S.players.some((p,i)=>deviceState(p)!==roster[i])){syncSeats();castLabel();}
   const driver=inputs[people[0].p.slot];
   const target=nextDriver();
   if(target&&driver?.swapBack){
     const other=people.find(a=>a.p===target);
     if(other)other.p=people[0].p;
     people[0].p=target;
     syncSeats();
     castLabel();
   }else if(target&&driver?.swap&&script.steps[index+1]&&script.steps[index+1].kind!=='pages'){
     const choices=S.players.filter(available);
     const seat=choices.findIndex(p=>p.slot===(requestedSlot??people[0].p.slot));
     requestedSlot=choices[(seat+1)%choices.length].slot;
     castLabel();
   }
   if(helpers.length){
     // Crowded or private scenes have fixed parts until the next story beat.
     // Helpers may guide and read without advancing another child's dialogue.
     inputs=inputs.map((v,i)=>v&&helpers.some(p=>p.slot===i)?{guide:v.act,share:v.share,reread:v.reread}:v);
   }
   const go=inputs.some(i=>i?.act)||press;
   const jump=inputs.some(i=>i?.jumpP)||press;
   if(inputs.some(i=>i?.share||i?.reread))read();
   const any=go||jump;
   if(any||pointer||inputs.some(p=>Math.abs(p?.mx||0)>.18))set.wide=true;
   if(set.exchange&&!set.exchange.replied&&(any||(!Speech.active&&age>=(Speech.on()?5:3.5)))){
     replyTo(set);
     if(any){press=false;return;}
   }
   support(set,inputs);
   let incoming=pointer||inputs.find(i=>i&&Math.abs(i.mx)>.18)?.mx||0;
   const movingTogether=kind==='row'||phase&&['cross','seal','carry'].includes(kind);
   const tap=tapKey,hop=hopKey;
   const pressJump=press;press=false;
   if(kind==='spring'){
     const lead=Math.max(...people.map(a=>a.x));
     special.forEach(g=>g.scale.setScalar(Math.max(g.scale.x,Math.min(1,lead-g.position.x+1))));
   }
   if(kind==='meet'&&special)api.posePerson(special,{dt,cheer:success>0});
   if(success){
     success+=dt;
     if(kind==='sling'){
       const t=Math.min(1,success*2);special.position.set(-3+t*8,1+2.5*t+Math.sin(t*Math.PI)*.5,0);
       // 1 Samuel 17:49. Fall forward, coming to rest against the shield.
       const fall=T.MathUtils.smoothstep(success,.5,1.21);
       special.position.z=-.38*t;
       special.position.x-=.59*t;
       special.position.y-=.54*t;
       special.visible=t<1;
       prop.rotation.z=0;
       prop.rotation.y=-.87-.4*fall;
       prop.rotation.x=fall*1.57;
       prop.position.y=1.18*fall*fall;
       if(!S.gentleMotion)for(const side of [-1,1])for(let i=0;i<6;i++){
         const rank=cast.get('visitorarmy'+side+i);
         if(!rank)continue;
         const reaction=T.MathUtils.smoothstep(success,.6+i*.04,1.35);
         if(side>0){
           rank.rotation.y=-.92+2.47*reaction;
           rank.position.x=6.8+i*.75+reaction*1.1;
         }
         api.posePerson(rank,{dt,stride:side>0?reaction:0,cheer:side<0&&reaction>.55,
           expression:side>0?'worry':'listen'});
       }
     }
     if(kind==='release'&&!set.flight)prop.position.set(-5+success*8,1+Math.sin(success*1.7)*2,-success*1.6);
     if(kind==='rest'&&S.level.id==='1-1'){
       const a=people[0];a.m.rotation.z=Math.min(1,success*2)*1.5;a.m.position.y=Math.min(1,success*2)*.39;
     }
     if(kind==='rest')people.forEach(a=>api.posePerson(a.m,{dt,headPitch:.5}));
     if(success>1.4)next();
     return;
   }
   if(beatTick(dt,inputs,any,pressJump,incoming,tap,hop))return;
   if(line.object==='curtain')prop.children.slice(1).forEach((m,i)=>{m.position.x=(i?1:-1)*Math.min(1.62,age*.67);});
   const lead=people[0],active=people.filter(a=>a.p.joined);
   if(kind==='cross'&&!phase)prop.position.x=-1;
   if(kind==='cross'&&phase)lead.m.userData.storyActor.body.rotation.x=.16;
   if(movingTogether){
     const direction=kind==='seal'?-1:1;
     // A younger sibling pushing the other way cannot pin a shared load in place.
     if(inputs.some(i=>i&&i.mx*direction>.22))incoming=direction;
     if(kind==='row'){
       if(any||Math.abs(incoming)>.3&&age-work>.38){work=age;progress=Math.min(12,progress+1.18);}
       shift=Math.min(progress,shift+dt*4.1);carried.position.x=-7+shift;
     }else{
       const help=inputs.filter(i=>i&&i.mx*direction>.22).length;
       shift=Math.min(kind==='seal'?3:11,Math.max(0,shift+dt*(2.5+Math.min(help,3)*.55)*Math.max(-1,Math.min(1,incoming*direction))));
       if(kind==='cross'){
         carried.position.set(-5+shift,1.32,-.48);
         const incline=Math.max(0,Math.min(1,(shift-2)/8));
         carried.rotation.z=incline*.065;
         carried.rotation.x=.33;
         if(shift>2&&shift<7)carried.rotation.y=.32*Math.sin((shift-2)*Math.PI/5);
         prop.position.x=carried.position.x+4.2;prop.rotation.y=1.24;
         api.posePerson(prop.children[0],{dt,stride:Math.abs(incoming)});
         if(shift>4)$('div').textContent='Women mourned for Jesus. He turned and spoke to them on the road. Simon carried the cross behind him.';
       }else if(kind==='seal'){prop.position.x=8-shift;prop.rotation.z=shift/1.25;}
       else {prop.position.x=-5+shift;prop.position.y=.91;prop.position.z=.27;}
     }
   }
   for(const [i,a] of people.entries()){
     const input=inputs[a.p.slot],dx=(kind!=='meet'||!i?pointer:0)||input?.mx||0;
     a.m.visible=a.shadow.visible=a.p.joined;
     if(movingTogether){
       a.x=kind==='seal'?prop.position.x+1.53+i*.82:kind==='row'?carried.position.x+i*.78-1:-5+shift+(kind==='cross'?1.11-i*1.21:i*.82-.5);
       a.m.position.z=kind==='cross'?.04+.1*(i%2):i%2?-.38:.5;
     }else{
       const prev=a.x;
       a.x=Math.min(9,Math.max(-10,a.x+dt*5.5*Math.max(-1,Math.min(1,dx))));
       if(kind==='spring'){
         if(!a.h&&(input?.jumpP||input?.act||(!i&&pressJump)))a.v=6.7;
         a.v-=dt*18;a.h=Math.max(0,a.h+a.v*dt);
         if(!a.h)a.v=0;
         for(const spot of set.drops){
           if(!a.p.joined||spot.at!=null||Math.abs(a.x-spot.x)>.93||a.h<.72)continue;
           spot.at=age;spot.drop.visible=false;
           api.bell?.(set.splashes++);
         }
       }
       if(kind==='run'){
         if(set.frogs&&set.frogs.some(f=>Math.abs(a.x-f.position.x)<.54&&Math.abs(a.h-f.position.y)<.65)&&!a.slip){
           a.slip=.7;a.x=Math.max(-8,a.x-.6);a.v=5;api.sfx?.('jump');
         }
         a.slip=Math.max(0,(a.slip||0)-dt);
         if((input?.jumpP||go)&&!a.h)a.v=6.5;
         a.v-=dt*15;a.h=Math.max(0,a.h+a.v*dt);
         if(!a.h)a.v=0;
         for(const x of [-2.5,2.5])if(a.h<.55&&Math.abs(a.x-x)<.49&&Math.abs(prev-x)>=.49)a.x=prev;
       }
     }
     const floor=kind==='climb'?.38*Math.max(0,Math.min(5,Math.floor((a.x+4)/2)+1)):0;
     a.m.position.set(a.x,a.h+floor,a.m.position.z);
     const portrait=!dx&&!set.wide&&!movingTogether&&!S.gentleMotion&&skyPlane&&['walk','inspect','mark','call','seek'].includes(kind)?
       1-T.MathUtils.smoothstep(age,1.07,2.6):0;
     a.m.rotation.y=kind==='seal'&&phase?-1.3:dx<0?-1.27:1.15-.71*portrait;
     a.shadow.position.set(a.x,.042+floor,a.m.position.z);
     a.band.position.set(a.x,2.3+a.h+floor,a.m.position.z);
     const replying=set.exchange?.replied&&age-set.exchange.replyAt<1.85&&a.role===set.exchange.replyVoice;
     // A listener follows the speaker, then the action. Never move a player's feet.
     const other=set.exchange?.replied?people.find(p=>p.role===set.exchange.replyVoice):null;
     const targetX=other&&other!==a?other.x:set.opponent?.position.x??goal;
     const attentive=!movingTogether&&!dx&&!S.gentleMotion;
     const attention=attentive?Math.sign(targetX-a.x)*(.19+.08*Math.sin(age*2+i)):0;
     api.posePerson(a.m,{dt,turn:attention,stride:Math.abs(movingTogether?incoming:dx),talking:replying||undefined,
       expression:replying?'listen':line.place==='calvary'||line.place==='dark'||(S.level.id==='5-7'&&portrait)?'worry':line.place==='dawn'?'wonder':undefined,
       headPitch:kind==='cross'?.23:replying?-.08:portrait?-.045:0});
     if(attentive&&portrait&&a.role&&a.arms[1]&&!replying){
       const reach=Math.sin(Math.min(Math.PI,Math.max(0,(age-i*.16)*2.2)))*portrait;
       a.arms[1].rotation.x-=reach*Math.min(1,dt*6)*1.02;
       a.arms[1].rotation.z-=reach*Math.min(1,dt*6)*.64;
     }
     if(movingTogether||!a.role)a.arms.forEach((arm,j)=>{
       arm.rotation.x=movingTogether?-1.36+(j?.12:0):Math.sin(age*10+j*Math.PI)*.49*Math.abs(dx);
     });
   }
   if(passage&&phase&&prop)prop.rotation.z=-.62*(set.meter||0);
   if(kind==='sling'&&prop&&!S.gentleMotion){
     prop.rotation.z=.019*Math.sin(age*2.5);
     const giant=cast.get('giant');
     if(giant)api.posePerson(giant,{dt,turn:-.26,headPitch:.19,expression:'worry'});
   }
   if(kind==='meet'&&!special){
     const [adam,eve]=people;
     // Either sibling can close the distance. Helpers cannot strand the pair.
     const together=Math.abs(adam.x-eve.x)<1.7;
     if(age>6&&any&&!together){
       // A child on another controller can call the pair together too.
       const mid=(adam.x+eve.x)/2;
       adam.x=mid+.55;eve.x=mid-.55;
     }
     focus.position.x=(adam.x+eve.x)/2;
     adam.m.rotation.y=adam.x>=eve.x?-1.22:1.22;eve.m.rotation.y=-adam.m.rotation.y;
     setHint(together?tap+' · Greet each other':age>6?tap+' · Call Adam and Eve together':'Move Adam and Eve together');
     if(together&&any&&age>.4){success=.01;focus.visible=false;setHint('Adam and Eve together ✓');}
     return;
   }
   const nearest=active.reduce((n,a)=>Math.abs(a.x-goal)<Math.abs(n.x-goal)?a:n,lead);
   const close=Math.abs(nearest.x-goal)<1.55;
   const win=()=>{success=.01;focus.visible=false;setHint(line.action+(quietKinds.has(kind)||S.level.solemn?'':'   ✓'));if(!S.level.solemn&&!quietKinds.has(kind))Audio.sfx('page');};
   if(movingTogether){
      const left=kind==='seal';
      setHint(kind==='row'?'Stroke with '+tap+' or hold →':left?'← Push together':'→ '+line.action);
      if(shift>=(left?2.99:kind==='row'?11.95:10.99))win();
   }else if(!close){
      if(kind==='spring'){
        setHint('→ Follow the river · '+(set.splashes===3?'Three fish found!':(hop==='Tap'?'Tap Action':hop)+' to jump for drops '+set.splashes+'/3'));
        return;
      }
      setHint((nearest.x<goal?'→ ':'← ')+line.action+(kind==='run'?' · '+(hop==='Tap'?'Tap Action':hop)+' to jump':''));
   }else if(age>.4){
     if(kind==='sling'||kind==='net'){
       if(people.some(a=>a!==nearest&&inputs[a.p.slot]?.act))set.steadyUntil=age+1.5;
       const steady=set.steadyUntil>age;
       const v=(Math.sin(age*2.4)+1)/2;
       const zone=steady?.35:.22;
       if(kind==='net')special.position.y=1-v;
       setHint((Math.abs(v-.5)<zone?'● NOW · ':'○ Wait for gold · ')+tap+' · '+line.action);
       if(!special.userData.meter){
          const g=special.userData.meter=group(goal,3.03,0);
          box(0,0,0,3,.18,.13,black,g);box(0,0,.1,1.32,.2,.13,gold,g);
          oval(0,0,.28,.14,.19,.14,white,g);
       }
       special.userData.meter.children[1].scale.x=zone*6;
       special.userData.meter.children[2].position.x=(v-.5)*3;
       const shot=pressJump||people.some(a=>Math.abs(a.x-goal)<1.55&&(inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP));
       if(people.length>1&&!shot)setHint((steady?'Steady! ':'Partner · tap Action to steady · ')+tap+' to aim');
       if(kind==='sling'&&shot){
          const david=people[0];
          david.m.rotation.y=1.4;
          if(david.arms[0])david.arms[0].rotation.x=-1.7;
       }
       if(shot){if(Math.abs(v-.5)<zone||++work>=3){special.userData.meter.visible=false;win();}}
     }else if(kind==='signal'){
       const pattern=index%2?[1,-1,1]:[-1,1,1];
       setHint(line.action+' · '+pattern.map((d,i)=>i<step?'✓':d===1?'→':'←').join('  '));
       const d=inputs.some(i=>i&&Math.sign(i.mx)===pattern[step])?pattern[step]:Math.sign(incoming);
       if(d===pattern[step]&&age-work>.24){step++;work=age;api.bell(step%3);if(step===3)win();}
       people.forEach(a=>a.x=Math.min(goal+1,Math.max(goal-1,a.x)));
     }else if(['lift','build','mark'].includes(kind)){
       const count=line.object==='coin'?4:3;
       setHint(tap+' · '+line.action+'   '+step+'/'+count);
       if(any){
         if(kind==='lift')special.position.y=line.object==='bed'?2-step:.64*(step+1);
         else if(kind==='mark'&&set.door){
           box(step===2?0:step?1.12:-1.12,step===2?2.54:1.33,.04,step===2?2.44:.16,step===2?.17:2.51,.13,0x922833,special);
         }
         else if(kind==='mark')box((step-1)*.59,1.3,.25,.31,1.22,.13,0xab3934,special);
         else box((step%2-.5)*.67,.24+.44*Math.floor(step/2),0,.63,.43,.53,gold,special);
         if(++step===count)win();else api.bell(step%3);
       }
     }else{
       setHint(tap+' · '+line.action);
       if(any){
         if(['cross','carry','seal'].includes(kind)){
           phase=1;focus.position.x=kind==='seal'?5:6;
         }else win();
       }
     }
   }
 }
 function placeForOpening(beat){
   return beat.place!=='ark'; // preserve the wide deck and the entrance
 }
 function storyWidth(){
   const min=set.sail||set.wideField?10.8:set.pads.length&&people.length>1?8.5:7.5;
   return Math.min(14,Math.max(min,innerWidth/Math.max(1,innerHeight)*6.6));
 }
 // A small depth-aware filter only on portrait shots. The orthographic depth
 // is linear. Sample only behind the cast, keeping faces and clues sharp.
 let lens=null;
 function portraitShot(renderer,amount){
   const width=renderer.domElement?.width,height=renderer.domElement?.height;
   if(!amount||!renderer.capabilities?.isWebGL2||S.gentleMotion||S.quality>0||
       !api.drawShot||!width||width*height>2200000||renderer.getRenderTarget())return false;
   if(!lens){
     const target=new T.WebGLRenderTarget(width,height);
     target.depthTexture=new T.DepthTexture(width,height,T.UnsignedIntType);
     const uniforms={image:{value:target.texture},depthMap:{value:target.depthTexture},radius:{value:new T.Vector2()}};
     const filter=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
       vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
       fragmentShader:`
         varying vec2 st;uniform sampler2D image,depthMap;uniform vec2 radius;
         void main(){
           float depth=texture2D(depthMap,st).r;
           vec2 d=radius*smoothstep(.277,.346,depth);
           vec4 c=texture2D(image,st);
           if(d.x>0.00001){
             c=(2.*c+texture2D(image,st+d)+texture2D(image,st-d)
                    +texture2D(image,st+vec2(-d.x,d.y))+texture2D(image,st+vec2(d.x,-d.y)))/6.;
           }
           gl_FragColor=c;
         }`
     });
     const screen=new T.Scene(),pane=new T.Mesh(new T.PlaneGeometry(2,2),filter);
     pane.frustumCulled=false;screen.add(pane);
     lens={target,uniforms,screen,pane};
   }
   const {target,screen,uniforms}=lens;
   target.setSize(width,height);
   uniforms.radius.value.set(amount*1.26/width,amount*1.26/height);
   try{renderer.setRenderTarget(target);api.drawShot(renderer,scene,camera);}
   finally{renderer.setRenderTarget(null);}
   renderer.render(screen,camera);return true;
 }
 function drawShot(renderer,amount=0){
   if(amount&&portraitShot(renderer,amount))return;
   if(api.drawShot)api.drawShot(renderer,scene,camera);else renderer.render(scene,camera);
 }
 function render(renderer){
   updateStageArt();
   const farewell=kind==='warningArrows'&&!S.gentleMotion&&set.turn>=5;
   const frame=farewell?Math.min(1,Math.max(0,set.turn===5?(age-set.changed)/.68:1-(age-set.changed)/1.5)):0;
   const welcomeClose=kind==='payBack'&&set.verdictAt&&!S.gentleMotion?Math.min(1,(age-set.verdictAt)/.85):0;
   const aspect=innerWidth/Math.max(1,innerHeight),w=storyWidth()*(kind==='fieldWelcome'?.78:1-.38*frame-.29*welcomeClose),h=w/aspect;
   const mid=Math.max(-6,Math.min(6,people.reduce((n,a)=>n+a.x,0)/people.length));
   const x=welcomeClose?0:kind==='fieldWelcome'?Math.min(3.5,Math.max(-2,people[0].x*.7)):frame?-2.42*frame:kind==='pages'||set.actions&&w>=10?0:set.pads.length?set.scroll:w>=11||set.sail?0:mid*.72;
   camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();
   const y=kind==='lookout'?Math.max(0,Math.min(2.1,set.scroll*.2)):0;
   // Cut to the speaker for an automatic reply. Input always gives the wide
   // camera back immediately. Keep the entire family in view during play.
   const dialogue=set.exchange,at=age-dialogue?.replyAt;
   const reply=dialogue?.replied&&!set.wide&&!S.gentleMotion&&at>=0&&at<1.85;
   if(reply){
     const speaker=dialogue.replyVoice===dialogue.name?set.opponent:
       people.find(a=>a.role===dialogue.replyVoice)?.m;
     if(speaker?.visible){
       const out=Math.min(1,Math.max(0,(at-1.15)/.7)),weight=1-out*out*(3-2*out);
       const size=1-weight*Math.min(.69,Math.max(0,1-2.68/h));
       const center=x+(speaker.position.x-x)*weight;
       camera.left=-w*size;camera.right=w*size;camera.top=h*size;camera.bottom=-h*size;
       camera.updateProjectionMatrix();
       // Reverse the angle when the answer comes from the opposite side.
       const side=Math.sign(mid-speaker.position.x)||1;
       camera.position.set(center+side*weight*5,8-3.56*weight,25);camera.lookAt(center+side*.41*weight,2.45-1.27*weight,0);
       drawShot(renderer,weight);return;
     }
   }
   const close=!S.gentleMotion&&!set.wide&&set.opponent?Math.min(1,Math.max(0,(2.35-age)*1.75)):0;
   if(close){
     const zoom=1-close*.55;
     camera.left*=zoom;camera.right*=zoom;camera.top*=zoom;camera.bottom*=zoom;camera.updateProjectionMatrix();
     const center=x+(set.opponent.position.x-x)*close;
     camera.position.set(center,8-close,25);camera.lookAt(center,2.45-close,0);drawShot(renderer);return;
   }
   if(kind==='sling'&&success&&!S.gentleMotion&&aspect>1.2&&aspect<2.2){
     // Track the stone only after the timing challenge has been won.
     const pan=T.MathUtils.smoothstep(success,0,.54),ease=Math.sin(Math.min(1,success/1.4)*Math.PI);
     const size=1-.45*ease,aim=(-3+8*pan)*ease;
     camera.left=-w*size;camera.right=w*size;camera.top=h*size;camera.bottom=-h*size;camera.updateProjectionMatrix();
     camera.position.set(aim,8-3*ease,25);camera.lookAt(aim,2.45+.24*ease,0);drawShot(renderer);return;
   }
   const tremor=!S.gentleMotion&&set.shake!=null?Math.max(0,1-(age-set.shake))*Math.sin(age*38)*.22:0;
   // A short opening portrait before the children move. Preserve the
   // action camera for races, timing beats and the view of all three crosses.
   let lead=0;
   if(skyPlane&&!S.gentleMotion&&aspect>1.1&&aspect<2.2&&!set.pads.length&&
      !set.wideField&&!set.sail&&!set.opponent&&placeForOpening(line)&&['walk','inspect','seek','call','mark','carry'].includes(kind)){
     const k=Math.max(0,Math.min(1,(2.6-age)/1.53));
     lead=k*k*(3-2*k);
     if(set.wide){
       set.pullFrom??=age;
       lead*=Math.max(0,1-(age-set.pullFrom)/.38);
     }
     const span=Math.max(...people.map(a=>Math.abs(a.x-mid)));
     const zoom=1-lead*Math.max(0,1-Math.max(4.52,span+1.42)/w);
     camera.left*=zoom;camera.right*=zoom;camera.top*=zoom;camera.bottom*=zoom;
     camera.updateProjectionMatrix();
   }
   // Open on the empty tomb itself before revealing the witnesses.
   const reveal=S.level.id==='7-5'&&line.place==='dawn'&&(line.object==='linen'||line.object==='stone');
   const focus=x+((reveal?5:mid)-x)*lead,drift=lead*(reveal?-2.8:3.67);
   camera.position.set(focus+tremor+drift,8+y-4.17*lead,25);
   camera.lookAt(focus,2.45+y-(reveal?.38:1.07)*lead,0);drawShot(renderer,lead);
 }
 next();
 return {tick,render,get roles(){return people.map(a=>a.role||null);},get line(){return line;},get index(){return index;},get progress(){return {heard:set.camp?.filter(h=>h.heard).length,lampNotes:set.echoes,teamLeaps:set.leaps,harmonies:set.hymn?.echoes,ropeEnds:set.ends?.slice(),splashes:set.splashes,notes:set.notes,arrived:people.filter(a=>a.landed).length,meter:set.meter,roleCount:people.length,lead:people[0].p.slot,turn:set.turn,goal,phase,shift,step,x:people[0].x,success};}};
}
// A bonus can still be collected and counted, but it never holds the Bible closed.
const required={
 '2-4':{altar:[1,'Build the altar, then look for the ram']},
 '8-1':{visitors:[1,'Listen to a disciple in any lane'],porch:[1,'Go up the steps to Peter']},
 '8-8':{sticks:[1,'As Paul, put a bundle on the fire']},
 '2-5':{store:[1,'Take grain to the blue triangle'],share:[1,'Open the stores and sell grain']},
 '7-1':{care:[3,'Tend the man’s wounds'],inn:[1,'Take him to the inn and pay for his care']},
 '2-2':{water:[2,'Take two jars to the trough'],camels:[1,'Ride or lead a camel to the house']},
 '8-5':{pray:[1,'Join the prayer at Mary’s house'],knock:[1,'Knock at the gate as Peter'],open:[1,'Answer the knock as Rhoda']},
 '1-2':{fruit:[1,'Listen at the tree'],lamps:null},
 '1-4':{crystals:null,altar:[1,'Bring a stone and build with Noah’s family']},
 '2-1':{pack:[1,'Load the caravan'],camp:[1,'Raise the first tent together']},
 '8-6':{listen:[1,'Sing in the prison'],gather:[1,'Stay with the prisoners by the ring'],light:null,care:[2,'Wash Paul’s and Silas’s wounds']},
 '2-6':{gifts:null},
 '3-9':{lead:[1,'Meet Pharaoh at the gold ring']},
 '3-3':{pack:null,home:[3,'Speak to three families before nightfall']},
 '5-2':{tree:[1,'Rest under the tree'],food:[2,'Eat and drink twice']},
 '5-5':{bricks:null,see:[1,'Stay for the officials’ inspection']},
 '3-4':{bundles:null},
 '3-6':{route:[3,'Use Action at three families']},
 '5-4':{lamps:null},
 '6-2':{pack:[1,'Use Action at the house to leave'],road:[1,'Slip past the lanterns to the road']},
 '6-5':{gather:[12,'Return to the hill as the baskets fill']},
 '6-1':{sheep:[2,'Watch over two sheep'],town:[1,'Find the manger in Bethlehem']},
 '7-3':{prepare:[1,'Take the towel by the table'],lamps:[1,'Join the disciples at supper']},
 '7-5':{spices:[1,'Reach the open tomb with your spices']},
 '7-2':{prepare:[1,'Welcome Jesus at the house'],restore:[1,'Show what fourfold means']},
 '8-7':{books:[1,'Bring your own books to the fire'],friends:[1,'Meet the two men in the theater'],paul:[1,'Warn Paul outside the theater']},
 '8-9':{marks:null},
 '8-10':{lamps:[7,'Write to the seven churches']},
 '8-12':{water:[3,'Listen to the witnesses among the palms']},
 '8-13':{look:[3,'Witness the rider, rebellion and judgment']}
};
function prepare(L,tasks){
 if(L.id==='2-1'&&!L.excursion)L.startMessage='Travel as Abram and Sarai. Use Action in the ring to roll up the screen. The helpers are for our game.';
 if(L.id==='2-4'&&!L.excursion)L.startMessage='Play Isaac and Abraham. Follow the striped banners. The bundles and extra helpers are for our game.';
 if(L.id==='2-5'&&!L.excursion)L.startMessage='Play Joseph. Take one sack across the canals to the blue triangle.';
 if(L.id==='2-2'&&!L.excursion)L.startMessage='Play Rebekah. Go down the ramp on the left. Use Action by the well.';
 if(L.id==='4-3'&&!L.excursion)L.startMessage='Play David. Call the sheep and lead them home. Try both fish crossings for a secret.';
 if(L.id==='8-10'&&!L.excursion){
   L.startMessage='Play John on Patmos. Use Action at each lamp. Other players are readers in our game.';
   L.introStory=[{title:'Seven churches',text:'John wrote what Jesus told him. In our game, step inside pictures of the messages and see what they meant.'}];
 }
 if(L.id==='7-3'&&!L.excursion)L.startMessage='Peter and John, follow the man with the water jar. He waits for you. Extra helpers are just for our game.';
 if(L.id==='8-7'&&!L.excursion)L.startMessage='Play believers who chose to give up magic. Take your own bundle to the fire.';
 if(L.id==='8-1'&&!L.excursion)L.startMessage='You’re visitors in Jerusalem. Pick any street. Use Action beside a disciple to listen.';
 if(L.id==='1-4'&&!L.excursion)L.startMessage='Lead Noah’s family down the ridge. Bring one stone to the altar. Crystals are optional.';
 if(L.id==='8-4'&&!L.excursion)L.startMessage='As Saul’s companion, use Action by him. Lead him through the gate to Straight Street.';
 if(L.id==='8-5'&&!L.excursion)L.startMessage='Play Rhoda. Press Action inside the ring to join the church in prayer.';
 if(L.id==='3-9'&&!L.excursion)L.startMessage='Play as Moses and Aaron. Dodge the frogs and press Action in the gold ring at the palace.';
 if(L.id==='6-2'&&!L.excursion)L.startMessage='Play Joseph and Mary. Use Action at the gold ring. The patrols are just for our game.';
 if(L.id==='3-6'&&!L.excursion)L.startMessage='Lead the camp as Moses. Use Action at each gold ring below the rope.';
 if(L.id==='5-2')L.startMessage='Run as Elijah. The riders and extra travelers are just for our game.';
 if(L.id==='5-1')L.startMessage='Play the widow gathering sticks. Our well, crossings and extra helpers are imagined.';
 if(L.id==='3-3')L.startMessage='Play Moses and the elders. Use Action at each family. Our route is imagined. Supplies are optional.';
 if(L.id==='7-5'&&L.bibleConnection)L.bibleConnection.passage='Luke 24 • John 20–21';
 if(L.id==='8-6')L.startMessage='Go to Paul and Silas. Stand by the music and sing along with Action.';
 if(L.id==='5-5')L.startMessage='Go to the builders’ square. Listen for the music and stand with the friends.';
 if(L.id==='3-4')L.startMessage='Cross the sea! Families will join as you pass. Stay ahead of the chariots.';
 const changes=required[L.id];
 if(!changes||L.excursion)return;
 L.tasks=L.tasks.filter(t=>{
   const change=changes[t.id];
   if(changes[t.lockedUntil]===null){delete t.lockedUntil;delete tasks[t.id].lockedUntil;}
   if(change===null){tasks[t.id].optional=true;return false;}
   if(change){[t.total,t.label]=change;Object.assign(tasks[t.id],{label:t.label,total:t.total});}
   return true;
 });
}


window.SQJourney={resurrectionMemory,acts,scripts,begin,rolesFor,gardenCast,prepare};
})();
