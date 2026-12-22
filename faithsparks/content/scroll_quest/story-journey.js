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

// A bonus can still be collected and counted, but it never holds the Bible closed.
const required={
 '2-4':{altar:[1,'Build the altar, then look for the ram']},
 '8-1':{visitors:[1,'Listen to a disciple in any lane'],porch:[1,'Go up the steps to Peter']},
 '8-8':{sticks:[1,'As Paul, put a bundle on the fire']},
 '2-5':{store:[1,'Explain the dreams and store grain'],share:[1,'Open the stores and sell grain']},
 '7-1':{care:[3,'Tend the man’s wounds'],inn:[1,'Take him to the inn and pay for his care']},
 '2-2':{water:[2,'Serve the traveler, then fill the trough'],camels:[1,'Meet Isaac beyond the city']},
 '8-5':{pray:[1,'Join the prayer at Mary’s house'],knock:[1,'Knock at the gate as Peter'],open:[1,'Answer the knock as Rhoda']},
 '1-2':{fruit:[1,'Come out of hiding'],lamps:[3,'Cross the stream, climb and leave Eden']},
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
 if(L.id==='2-4'&&!L.excursion)L.startMessage='Abraham set out with Isaac, two young men and a donkey. The cliff jumps and extra helpers are for our game.';
 if(L.id==='2-5'&&!L.excursion)L.startMessage='Play Joseph. Use Action by Pharaoh to hear his dreams.';
 if(L.id==='2-2'&&!L.excursion)L.startMessage='Play Rebekah. Go down the ramp on the left. Use Action by the well.';
 if(L.id==='4-3'&&!L.excursion)L.startMessage='Play David. Call the sheep and lead them home. Try both fish crossings for a secret.';
 if(L.id==='8-10'&&!L.excursion){
   L.startMessage='Play John on Patmos. Use Action at each lamp. Other players are readers in our game.';
   L.introStory=[{title:'Seven churches',text:'John wrote what Jesus told him. In our game, step inside pictures of the messages and see what they meant.'}];
 }
 if(L.id==='7-3'&&!L.excursion)L.startMessage='Peter and John, follow the man with the water jar. He waits for you. Extra helpers are just for our game.';
 if(L.id==='8-7'&&!L.excursion)L.startMessage='Play believers who chose to give up magic. Take your own bundle to the fire.';
 if(L.id==='8-1'&&!L.excursion)L.startMessage='You’re visitors in Jerusalem. Pick any street. Use Action beside a disciple to listen.';
 if(L.id==='1-4'&&!L.excursion)L.startMessage='The ark rested on the mountains of Ararat. Play as Noah’s family. Our jumping route is for the game.';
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


window.SQJourney={resurrectionMemory,acts,scripts,rolesFor,gardenCast,prepare};
})();
