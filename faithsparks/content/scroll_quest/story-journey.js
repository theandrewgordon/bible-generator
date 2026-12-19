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
 'ark|Noah|lift|window|Open the window|Noah sent out a raven. Later he sent a dove, but she found nowhere to rest.',
 'ark|Noah|release|dove|Send the dove a second time|After seven more days Noah let her fly again. That evening she brought back a fresh olive leaf.',
 'ark|Noah|release|dove|Let the dove fly once more|Seven more days passed. This time she stayed away. Noah waited for God to tell him to leave.');
episode('1-5','route','Genesis 11:1–9',
 'town|Brick maker|build|tower|Fit the baked bricks|The builders wanted a great name for themselves. They wanted to stay together in one place.',
 'town|Builder|signal|gate|Match the silent gestures|The LORD confused their speech. They could no longer understand each other. The work stopped and the people scattered.');
episode('2-1','camp','Genesis 15:1–6',
 'night|Abram|walk|tent|Step outside the tent|Years later, Abram asked who would inherit his household. He still had no child. God brought him outside.',
 'night|Abram|seek|star|Look up at the stars|God promised Abram more descendants than he could count. Abram believed the LORD.');
scripts['2-1'].opening={passage:'Genesis 12:1–5',steps:[
 {place:'town',role:'Abram',kind:'walk',object:'house',action:'Leave the family home',text:'The LORD told Abram to leave his country. He would show Abram where to go and bless all families through him.'}
]};
episode('2-4','altar','Genesis 22:5–14',
 'hill|Isaac|carry|wood|Carry the wood up the hill|The servants stayed behind. Isaac asked his father where the lamb was. Abraham said God would provide.',
 'hill|Abraham|walk|altar|Stand beside Isaac|Abraham bound Isaac and raised the knife. The angel of the LORD stopped him.',
 'hill|Abraham|seek|ram|Look for the ram in the thicket|Abraham offered the ram in place of his son. Isaac lived.');
episode('2-2','start','Genesis 24:10–21',
 'desert|Abraham’s servant|rest|well|Stop at the well to pray|The servant asked God to show him the right woman through an offer to water his camels.',
 'desert|Rebekah|lift|well|Draw water for the traveler|Rebekah gave him a drink. Then she offered to draw enough water for all his camels.');
episode('2-3','whole',"Genesis 28:10–22",
 "hill|Jacob|ridge|rock|Find shelter before dark|Jacob left Beersheba for Haran. He was running from Esau, who wanted to kill him.",
 "night|Jacob|slide|rock|Set a stone by your head|The sun went down. Jacob lay down to sleep with a stone for his pillow.",
 "night|Jacob|dream|star|Watch the messengers|In a dream a stairway reached to heaven. God’s angels went up and down it.",
 "night|Jacob|hush|star|Listen to the promise|The LORD promised Jacob land and descendants. All families would be blessed through them. God would stay with him and bring him back.",
 "dawn|Jacob|raise|rock|Stand up the same stone|Jacob woke in awe. He set up the stone as a pillar, poured oil on it and named the place Bethel, the house of God.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('2-5','start','Genesis 41:14–36',
 'palace|Joseph|signal|grain|Pair the two dream patterns|Pharaoh saw seven thin cows devour seven healthy ones. Then seven thin ears swallowed seven good ears.',
 'palace|Joseph|walk|king|Explain both dreams to Pharaoh|Joseph said God gave the answer. Seven years of plenty would be followed by seven years of famine.',
 'desert|Joseph|build|store|Open the storehouses for grain|Pharaoh put Joseph in charge of preparing Egypt for the famine.');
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
episode('3-2','ridge','Exodus 3:1–15',
 'hill|Moses|seek|bush|Find the bush that keeps burning|The bush was on fire, but it did not burn up. God called Moses by name.',
 'hill|Moses|rest|bush|Take off your sandals here|God told Moses to come no closer. The ground was holy. God had seen his people suffer and would send Moses to Pharaoh.');
episode('3-9','start','Exodus 7–10',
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
episode('3-6','route','Exodus 19–20',
 'hill|Moses|run|tent|Take the instructions down to camp|The people were to prepare for the third day. God set a boundary around the mountain.',
 'night|Israelite family|signal|horn|Listen for the trumpet|Thunder sounded, smoke rose and the mountain shook. The people trembled as God gave his commands.');
episode('3-7','gifts','Exodus 36:1–7; 40:34–38',
 'desert|Bezalel|build|cloth|Weave the curtain|God gave the workers skill. The people brought more than enough material.',
 'desert|Aholiab|walk|tent|Tell Moses there is enough|Moses told the people to stop bringing gifts. The workers could finish the tabernacle.');
episode('3-8','start','Joshua 2:15–21; 6:22–25',
 'town|Rahab|lift|window|Lower the spies by a rope|Rahab helped the two spies escape from her house on the wall.',
 'town|Rahab|mark|window|Tie the scarlet cord|The cord marked the house. Rahab needed to bring her family inside before the city fell.');
episode('4-1','glean','Ruth 2:8–18',
 'field|Boaz|walk|family|Offer Ruth protection and water|Ruth had left her country to care for Naomi. Boaz told his workers to keep her safe.',
 'field|Reaper|mark|grain|Leave extra handfuls for Ruth|Boaz told the reapers to leave grain on purpose. Ruth would bring home enough to share.');
episode('4-2','whole',"1 Samuel 3:1–18",
 "night|Samuel|hush|bed|Lie down near the lamp|Samuel served under Eli. One night, before the lamp went out, the LORD called Samuel by name.",
 "night|Samuel|toEli|elder|Run to Eli|Samuel thought Eli needed him. But Eli had not called him. He sent him back to bed.",
 "night|Samuel|echo|bed|Return and listen|The LORD called again. Samuel ran to Eli a second time. Again Eli sent him back.",
 "night|Samuel|third|elder|Answer the third call|This time Eli understood. He told Samuel how to answer if the LORD called again.",
 "night|Samuel|listenFor|bed|Stay and answer the LORD|The LORD called Samuel twice by name. Samuel answered that he was listening. God would judge Eli’s family for his sons’ evil, which Eli had not restrained.",
 "dawn|Samuel|doors|gate|Open the doors at dawn|Samuel lay there until morning. He was afraid to tell Eli what he had heard.",
 "town|Samuel|call|elder|Tell Eli everything|Eli asked Samuel to hide nothing. Samuel told him the whole message. Eli accepted the LORD’s judgment.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('4-3','stones','1 Samuel 17:38–51',
 'hill|David|walk|armor|Leave Saul’s armor behind|David had not practiced in Saul’s armor. He faced the giant trusting the LORD.',
 'hill|David|sling|giant|Release one stone at the giant|Goliath mocked David. David came in the name of the LORD.',
 'hill|Israelite soldier|run|shield|Join the pursuit|David killed Goliath and cut off his head with the giant’s sword. The Philistines fled.');
episode('4-4','robe','1 Samuel 24:4–12',
 'cave|David|walk|family|Restrain the men in the cave|David’s conscience troubled him even for cutting Saul’s robe. He would not let his men harm the king.',
 'cave|David|rest|cloth|Wait until Saul leaves|The piece of cloth would show Saul that David had spared him.');
episode('4-5','way','1 Samuel 25:23–39',
 'hill|Abigail|rest|captain|Bow before David|Nabal insulted David. Abigail pleaded with David to avoid needless bloodshed.',
 'hill|David|signal|horn|Call your men back|David blessed God for sending Abigail. He accepted the food and spared the household. Later the LORD struck Nabal and he died.');
episode('4-6','start','1 Kings 5–6',
 'hill|Quarry worker|build|rock|Shape the stone at the quarry|Solomon ordered great stones for the foundation. Each was prepared before it reached the temple.',
 'river|Cedar worker|row|wood|Guide the cedar raft|Hiram sent timber by sea. No hammer or iron tool was heard at the building site.');
episode('5-1','table','1 Kings 17:14–24',
 'town|Widow|seek|bread|Look in the jar again|The flour and oil lasted as the LORD promised. Later the widow’s son became sick and died.',
 'town|Elijah|climb|bed|Go up to the room to pray|Elijah cried out to the LORD for the child. The LORD heard him and restored the boy’s life.',
 'town|Elijah|walk|family|Bring the living child to his mother|The mother knew the word of the LORD was true.');
episode('5-2','start','1 Kings 18:36–40; 19:1–8',
 'palace|Messenger|walk|queen|Hear Jezebel’s threat|After the LORD answered by fire on Carmel, the prophets of Baal were killed. Jezebel threatened Elijah’s life.',
 'desert|Elijah|run|tree|Flee into the wilderness|Elijah was afraid and exhausted. He asked to die. God sent him rest, food and water.');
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
 "town|Daniel|kneel|window|Pray as usual|Daniel knew the decree. He still knelt three times a day, giving thanks. The men saw him and told the king.",
 "cave|Darius|slide|stone|Seal the entrance|Darius tried to save Daniel until sunset. He could not change the law. Daniel was thrown into the den and a stone was sealed over it.",
 "night|Darius|vigil|bed|Watch the night pass|The king could neither eat nor sleep. In the den God sent his angel and shut the lions’ mouths.",
 "dawn|Darius|call|rock|Call down to Daniel|At dawn the king called anxiously. Daniel answered! God had sent his angel and Daniel was unharmed.",
 "hill|Daniel|rescue|rock|Come out of the den|Daniel was lifted out unharmed because he trusted God. The king ordered the accusers and their families thrown to the lions. They died. Darius commanded reverence for Daniel’s God.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('5-7','start','Esther 3:8–15; 4:1–17',
 'palace|Royal scribe|mark|scroll|Read the sealed decree|Haman plotted to kill every Jew in the kingdom. The order went out under the king’s seal.',
 'town|Mordecai|run|gate|Bring the warning to the palace gate|Mordecai mourned and sent word to Esther. Going to the king uninvited could cost her life.',
 'palace|Esther|walk|scroll|Send word to fast for three days|Esther decided to go to the king even if she died.');
episode('5-8','start','Nehemiah 4:7–20; 6:1–16',
 'town|Lookout|climb|tower|Watch for enemies at the wall|Enemies planned to attack Jerusalem. The people prayed and set a watch day and night.',
 'town|Trumpeter|rally|horn|Call the families to the threatened place|Some worked and others guarded them. Nehemiah told the families to assemble when they heard the trumpet.');
episode('6-1','town','Luke 2:15–20',
 'night|Shepherd|seek|manger|Find the child lying in a manger|The shepherds found Mary and Joseph and the baby, just as the angel had said.',
 'night|Shepherd|run|family|Tell what you heard|The people marveled. Mary kept these things in her heart. The shepherds returned praising God.');
episode('6-7','court','Matthew 2:3–9',
 'palace|Scribe|seek|scroll|Find the prophecy about Bethlehem|Herod was disturbed by news of a king. The priests and scribes told him where the Christ would be born.',
 'palace|Wise man|walk|gate|Set out for Bethlehem|Herod asked for a report about the child. The star went ahead of the travelers.');
episode('6-2','road','Matthew 2:13–23',
 'desert|Joseph|rest|tent|Stay in Egypt|Herod ordered the boys two years old and younger in Bethlehem and the surrounding area killed. Families grieved.',
 'night|Joseph|walk|star|Listen to the warning in a dream|After Herod died, Joseph was told to return. He feared the new ruler in Judea. God warned him in a dream.',
 'hill|Joseph|run|house|Take the family to Nazareth|The family made their home in Galilee.');
episode('6-4','whole',"Luke 5:1–11",
 "sea|Simon Peter|haul|boat|Pull in the empty net|They had worked all night. Not a single fish. Jesus taught the crowd from Simon’s boat.",
 "sea|Simon Peter|oars|boat|Row out into deep water|Jesus told Simon to put out again. Simon agreed because Jesus said so.",
 "sea|Simon Peter|castNet|fish|Let the net down|They put out the net, just as Jesus said. What would they find this time?",
 "sea|Simon Peter|beckon|boat|Signal the other boat|Simon’s partners James and John came to help. Both boats were so full they began to sink.",
 "sea|Simon Peter|trim|boat|Bring both boats to shore|Simon fell at Jesus’ knees. He knew he was a sinner. Jesus told him not to fear. From now on he would catch people.",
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
 "sea|Disciple|watch|jesus|Look between the waves|Before dawn Jesus came walking on the water. They thought he was a ghost. He told them to take courage and not be afraid.",
 "sea|Disciple|reach|jesus|Watch from the boat|Peter asked to come to Jesus. He stepped onto the water, saw the wind and began to sink. He cried for help. Jesus immediately caught him.",
 "sea|Disciple|calm|boat|Listen as the wind stops|Jesus asked Peter why he doubted. They climbed aboard, the wind stopped, and the disciples worshiped Jesus as the Son of God.",
 "garden|Family|pages|scroll|Jump onto the open Bible|Land on the highest page to finish together. You can explore the original landscape after this story.");
episode('7-1','start','Luke 10:25–37 • A parable',
 'desert|Traveler|walk|rock|Look down the road|Jesus told of a traveler robbed, beaten and left half dead. A priest and a Levite passed him by.',
 'desert|Samaritan|run|bed|Cross the road to the wounded man|The Samaritan had compassion. He stopped to care for the man.');
episode('7-2','prepare','Luke 19:1–10',
 'town|Zacchaeus|mark|scroll|Set aside half for the poor|The crowd complained that Jesus had come to a sinner’s home. Zacchaeus promised half his goods to the poor.',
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
 'desert|Philip|run|scroll|Listen to the official reading|The Ethiopian official was reading about a sheep led to slaughter. Who was Isaiah describing?',
 'desert|Philip|walk|elder|Explain the passage|The official asked Philip to sit with him. Was the prophet speaking about himself or someone else?',
 'desert|Ethiopian official|rest|scroll|Listen beside Philip|Philip told him about Jesus. On the road ahead they would find water.');
episode('8-4','start','Acts 9:1–9',
 'desert|Saul|run|gate|Travel toward Damascus|Saul planned to arrest followers of Jesus. Suddenly a light from heaven surrounded him.',
 'hill|Saul|rest|star|Listen to Jesus|Saul fell. Jesus asked why Saul persecuted him. When Saul stood up he could not see.');
episode('8-5','start','Acts 12:1–11',
 'palace|Believer|walk|gate|Hear what has happened|Herod had James killed with a sword. Now Peter was in prison, guarded by soldiers.',
 'night|Believer|run|house|Reach Mary’s house|The church prayed earnestly for Peter. He was asleep between two soldiers.');
episode('8-6','gather','Acts 16:25–34',
 'cave|Paul|signal|gate|Call to the jailer|The doors were open. Thinking the prisoners had fled, the jailer was about to take his life. Paul called out that everyone was there.',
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
 '3-5':[family,family,['Moses','Elder 1','Elder 2','Elder 3']], '3-6':[null,family],
 '3-7':[['Bezalel','Aholiab','Weaver','Craft worker']], '3-8':[['Rahab','Spy 1','Spy 2'],null],
 '3-9':[['Aaron','Moses'],four('Egyptian witness')],
 '4-1':[['Boaz','Ruth','Reaper 1','Reaper 2']], '4-2':[null,null,['Samuel','Eli']],
 '4-3':[['David','Israelite soldier 1','Israelite soldier 2','Israelite soldier 3'],null,four('Israelite soldier')],
 '4-4':[['David','Companion 1','Companion 2','Companion 3']],
 '4-5':[['Abigail','David','Servant','Companion']], '4-6':[four('Quarry worker'),four('Cedar worker')],
 '5-1':[['Widow','Elijah'],null,['Widow','Elijah','Son']], '5-2':[null,null],
 '5-3':[null], '5-4':[null], '5-5':[['Shadrach','Meshach','Abed-nego','Herald'],friends],
 '5-6':[null,null,null], '5-7':[four('Royal scribe'),['Mordecai','Hathach'],['Esther','Hathach','Attendant 1','Attendant 2']],
 '5-8':[['Lookout','Nehemiah','Trumpeter','Builder']],
 '6-1':[['Shepherd 1','Mary','Joseph','Shepherd 2'],four('Shepherd')],
 '6-2':[['Joseph','Mary'],null,['Joseph','Mary']], '6-3':[four('Friend'),['Healed man','Friend 1','Friend 2','Friend 3']],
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
 '8-5':[four('Believer')], '8-6':[['Paul','Silas','Jailer'],['Paul','Silas','Jailer']],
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
 ['garden',['Mary Magdalene'],'path','house','Run to tell the disciples','Mary recognized the risen Lord! Jesus sent her to tell His brothers He was ascending to His Father. She told them she had seen Him.'],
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
scripts['2-6'].steps[2].text='Joseph sent the attendants out. He wept so loudly that the Egyptians heard him. He told his brothers who he was. They were terrified.';
scripts['2-6'].steps[2].roles=['Joseph','Benjamin','Judah','Brother'];
scripts['4-3'].steps[2].kind='dash';
encounters('4-3','1 Samuel 17:55–58',[
 ['palace',['David','Abner'],'report','king','Answer Saul about your family','Abner brought David to Saul. The king asked whose son he was. David named his father, Jesse of Bethlehem.']
]);
scripts['4-3'].passage='1 Samuel 17:38–58';
scripts['5-5'].steps[1].text='At the sound of the music the people were to fall down. Three friends served the living God. What would they do when the music began?';
scripts['3-4'].steps[1].text='The LORD put the pillar of cloud between Israel and Egypt. Moses stretched out his hand. A strong east wind blew all night. The LORD opened dry ground between the waters.';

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
 if(id==='6-6'&&index===3)return four('Disciple').slice(0,count);
 const row=rows?.[Math.min(index,rows.length-1)];
 if(!row||line.kind==='spring'||line.kind==='listen')return [line.role];
 if(count===1)return [line.role==='Women from Galilee'?row[0]:line.role];
 const roles=row.slice(0,count);
 if(row.indexOf(line.role)>=count)roles[count-1]=line.role;
 return roles;
}
function costume(name,i){
 const female=/^Eve$|Rebekah|Widow|Abigail|Esther|sister|daughter|mother|Mary|Joanna|Woman|Rahab|Miriam|wife|Daughter|Mother|Ruth|Attendant/.test(name);
 const child=['Boy','Son','Daughter'].includes(name);
 return {name,robe:[0x2873b6,0x9e3a46,0x476a32,0x7e478f][i],scarf:[0xffe6b4,0xf4b868,0xa3dfd4,0xd8b9ef][i],
   look:{beard:!female&&!child,skin:[0xb5794e,0x9f6442,0xc18d61,0x854831][i],age:child?'child':undefined}};
}
function gardenCast(api){
 return api.storyCast(garden.map(costume),{allowSwap:true,companion:(i,p)=>i===1?[p.pos.x+1.4,p.pos.z+.7]:null});
}

// A separate small stage keeps the world, checkpoint, timers and hero equipment intact.
function begin(S,api,Speech,Audio,done,script=scripts[S.level.id]){
 const T=api.THREE;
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
   if(!cast.has(id))cast.set(id,api.storyPerson(c,white,s,{register:false,beard:!female,skin:0xb5794e}));
   const m=cast.get(id);stage.add(m);m.position.set(x,y,z);m.rotation.set(0,-.62,0);m.visible=true;return m;
 }
 function tree(x,z){
   post(x,1.4,z,.25,3,wood);
   for(let i=-1;i<=1;i++){box(x+i*.42,2.1,z,.24,1.7,.2,wood).rotation.z=-i*.63;
    oval(x+i*1.04,3.6-Math.abs(i)*.63,z,1.47,1.16,1.3,i?leaf:0x739558);}
 }
 function cross(p,x,y,s){
   box(x,y+2*s,0,.29*s,4*s,.25*s,wood,p);
   box(x,y+2.97*s,0,2.5*s,.28*s,.28*s,wood,p);
 }
 function animal(p,type){
   const c=type==='lion'?0xdf9b43:white;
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
     if(big||type==='captain'){rod(.82,1.67*s,0,.07,s*3.3,wood);o(.82,3.4*s,0,.2,.44,.17,0xa7b5b1);}
     break;}
    case 'staff':rod(0,1.4,0,.09,2.8,wood);o(0,2.83,0,.16,.18,.16,gold);break;
    case 'star':for(let i=0;i<4;i++)b(0,2,0,.19,1.9,.19,gold).rotation.z=i*Math.PI/4;break;
    case 'tower':case 'gate':case 'window':case 'house':case 'store':case 'tent':{
     const h=type==='tower'?4.6:2.8;
     for(let i of [-1,1])b(i*1.28,h/2,0,.54,h,1.7,0xc5976d);
     b(0,h,0,3.2,.45,1.95,wood);
     if(type!=='gate')b(0,h/2,-.5,2.4,h,.65,0xe5c091);
     if(type==='tent'||type==='house')for(let i of [-1,1])b(i*.89,h+.6,0,2.27,.17,2.6,0xb34f32).rotation.z=-i*.49;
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
 const id=S.level.id,tag=id+'/'+index;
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
 if(tag==='1-2/0'){
   direct('cover',-3);prop.visible=false;
   for(const x of [-3,3]){tree(x,-1.5);for(let j=-2;j<=2;j++)oval(x+j*.43,.45,1.3,.64,.68,.48,leaf);}
   q.hide=oval(-7,3.2,0,.16,.16,.16,gold);
 }
 if(id==='1-4'){
   const sea=box(0,.41-index*.56,-2.85,34,2,3,0x4fa5bd);
   for(let i=-4;i<=4;i++)oval(i*3.7,-.5,-2.4,2,1.2,1.5,i%2?0x739958:0xb28454);
   q.motion.push(t=>sea.position.y=.41-index*.56+.05*Math.sin(2*t));
   if(index===0){direct('window',3);q.shutter=box(5,1.36,-.48,2,1.57,.16,wood);}
   else{
     direct('dove',-4);prop.position.set(-4,1,.7);
     q.leaf=oval(.8,.91,0,.37,.1,.09,leaf,prop);q.leaf.visible=false;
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
 if(tag==='2-4/1'){
   const knife=box(3.6,2.32,-.4,.087,.83,.14,white);
   q.motion.push(t=>knife.rotation.z=Math.min(1.5,t*.6));
   direct('stop',2);lineUp(2,'wood');lineAt(2,gold);
 }
 if(tag==='2-4/2'||tag==='2-6/0'||tag==='5-1/0'){
   focus.visible=false;
   q.covers=lineUp(3,id==='2-4'?'reeds':id==='2-6'?'grain':'bowl');
   q.hidden=id==='2-6'?2:id==='5-1'?0:1;
   direct("find",(q.hidden-1)*3.5);
   q.covers.forEach((m,i)=>{m.position.z=.6;if(i===q.hidden)m.scale.setScalar(1.23);});
   prop.visible=false;prop.position.set((q.hidden-1)*3.5,.83,-.1);
 }
 if(tag==='2-5/0'){
   for(let i=0;i<7;i++){
     const wheat=draw('grain',i*2-6,0,-2);
     q.motion.push(t=>wheat.scale.y=.42+1.35*(.5+.5*Math.cos(t*.82-i*.07)));
   }
 }
 if(tag==='2-6/1'){
   direct('stand',1);lineAt(1,gold);if(!people.some(a=>a.role==='Benjamin'))guest('Benjamin',2,0x3a7790);
   q.waitText='Stay beside Benjamin';
 }
 if(tag==='3-2/1'){
   direct('stop',1);lineAt(1,gold);
   q.sandals=[-.3,.3].map(x=>oval(x,.1,.55,.22,.085,.43,wood));
 }
 if(tag==='3-9/1'){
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
 if(tag==='3-3/0'){q.door=true;special.position.x=goal;special.position.z=.61;}
 if(tag==='3-4/1'){
   direct('part',-4);prop.position.set(-4,0,-1);
   q.walls=[-1,1].map(d=>box(d*4,1.6,-2,8,4,2,0x397eac));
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
 if(tag==='3-6/1'){for(let i=-3;i<=3;i++)post(i*2,.55,-2,.09,1.1,wood);box(0,1,-2,12,.08,.08,gold);}
 if(tag==='4-1/1'){
   direct('scatter',-4);q.sheaves=lineUp(4,'grain');q.sheaves.forEach(m=>m.visible=false);
   prop.visible=false;goal=q.sheaves[0].position.x;focus.position.x=goal;
 }
 if(tag==='4-3/1'){
   for(let i=0;i<5;i++)oval(-4+i*.42,.15,.65,.17,.13,.15,0x9c9488);
   for(const side of [-1,1])for(let i=0;i<6;i++)guest('army'+side+i,side*(7+i*.8),side<0?0x266c88:0x813029);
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
 if(tag==='5-8/1'){
   direct('watchman',-4);q.beacons=[-4,0,4].map(x=>{const gap=draw('tower',x,0,-1);gap.scale.setScalar(.62);return oval(x,3.6,-1,.31,.31,.31,gold);});
   q.beacons.forEach((m,i)=>m.visible=i===0);focus.position.x=goal;
 }
 if(tag==='6-1/0'){
   if(!people.some(a=>a.role==='Mary'))guest('Mary',goal-1.47,0x286890,true);
   if(!people.some(a=>a.role==='Joseph'))guest('Joseph',goal+1.47,0x985a36);
 }
 if(tag==='6-5/0'){
   prop.visible=false;
   if(!people.some(a=>a.role==='Boy'))person('lunchChild',2,0,-1,0x275494,true,.74);
   person('teacherLoaves',5.9,0,-1,white);
   for(let i=0;i<5;i++)oval(i*.69-3.4,.21,-.7,.33,.21,.29,0xd69248);
   for(let i=0;i<2;i++)draw('fish',i*1.16+.45,0,-.4).scale.setScalar(.68);
 }
 if(tag==='7-1/1'){
   const hurt=guest('hurt',4,0x945624);hurt.rotation.z=1.55;hurt.position.y=.6;
   for(let j=0;j<2;j++){
     const m=guest('passer'+j,2,0x665143);
     q.motion.push(t=>m.position.x=Math.min(12,1+4*t+j*2));
   }
 }
 if(tag==='7-2/1'){
   direct('restore',0);q.money=lineUp(4,'coin');prop.visible=false;
   q.money.forEach(m=>m.scale.setScalar(.65));
   q.bag=draw('bowl',6,0,-1);goal=q.money[0].position.x;focus.position.x=goal;
 }
 if(tag==='8-1/0'){
   const crowd=Array.from({length:5},(_,i)=>guest('ascend'+i,i*1.6-4,0x497568));
   q.motion.push(t=>prop.position.y=Math.min(4.9,t*.82));
 }
 if(tag==='8-3/1'){
   const cart=group(0,0,-1.8);
   box(0,.75,0,7,.34,2,wood,cart);
   for(let side of [-1,1])post(side*2,.57,1,.68,.23,wood,cart).rotation.x=Math.PI/2;
   draw('scroll',1,.18,-.45);
   q.motion.push(t=>cart.position.y=Math.sin(t*7)*.075);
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
 const sound=()=>api.bell?.(Math.min(6,step+1));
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
   if(S.level.id==='2-6'){
     const choice=q.covers[step];
     goal=choice.position.x;focus.visible=true;focus.position.x=goal;
     setHint((Math.abs(near.x-goal)<1.46?tap:near.x<goal?'→':'←')+' · '+['Open the oldest brother’s sack','Keep searching toward the youngest','Open Benjamin’s sack'][step]);
     if(any&&Math.abs(near.x-goal)<1.46){
       choice.visible=false;
       if(step===2){prop.visible=true;$('div').textContent='The silver cup! The brothers tore their clothes and returned to the city together.';end();}
       else{goal=q.covers[++step].position.x;sound();}
     }
     return;
   }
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
 }else if(mode==='window'){
   setHint('→ Slide the shutter · or '+tap);
   q.meter=Math.min(1,q.meter+Math.max(0,incoming)*dt*.42+(any?.18:0));phase=1;
   q.shutter.position.x=5+q.meter*2.2;if(q.meter>=1)end();
 }else if(mode==='dove'){
   if(!phase){setHint(tap+' · '+line.action);if(any){phase=1;work=age;focus.visible=false;}}
   else{
     const t=age-work,back=index===1&&t>2.4;
     prop.position.x=-4+6*(back?4.8-t:t);prop.position.y=1+Math.sin(t*.65)*2.58;
     prop.rotation.y=back?Math.PI:0;q.leaf.visible=back;
     setHint(back?'An olive leaf!':index===1?'Watch the horizon':'This time the dove stayed away.');
     if(t>(index===1?4.8:3.4))end();
   }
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
 const fire=x=>{
   for(let j=-2;j<=2;j++){
     oval(x+j*.32,.14,-1,.26,.22,.25,0x553438);
     const m=oval(x+j*.27,.32,-1,.13,.22,.15,j%2?0xff7733:gold);
     q.motion.push(t=>m.scale.y=.23+.09*Math.sin(7*t+j));
   }
 };
 const water=()=>{box(0,.03,-2,33,.1,4,0x348fba);
   for(let j=-8;j<=8;j++)box(j*1.25,.1,-2+Math.sin(j),.69,.06,.075,white);
 };
 if(k==='question'){
   draw('tent',-3,0,-1);draw('tent',-7,0,-2);
   start(point(-3,'Step out of the tent','The LORD said Abram’s own son would be his heir.'),
    point(2,'Look toward heaven','Could Abram count the stars? God told him his descendants would be like them.'));
 }else if(k==='provision'){
   draw('bowl',-4,0,-1);draw('cup',3,0,-1);
   const meal=feast(0);meal.visible=false;
   const flour=oval(-4,1,-1,.62,.14,.62,white);
   const drop=oval(3,1.12,-1,.46,.09,.46,gold);
   const day=(n,c)=>{scene.background.setHex(c);flour.visible=drop.visible=true;meal.visible=n>1;};
   start(point(-4,'Scoop flour','There was still flour in the jar.',()=>{flour.visible=false;}),
    point(3,'Pour the oil','The jug still held oil. They shared their bread.',()=>{drop.visible=false;meal.visible=true;}),
    point(0,'Look again the next morning','There was enough for another meal!',()=>day(2,0xffc98a)),
    point(-4,'Check the same jar','Many days passed. The jar never ran out, just as the LORD had said.',()=>day(3,0x99ddee)));
 }else if(k==='upstairs'||k==='homecoming'){
   const up=k==='upstairs';
   for(let i=0;i<9;i++)box(-4+i,(i+1)*.12,-.28,1,(i+1)*.24,3.5,0xa97242);
   draw('bed',5,2.16,-1);box(5.8,1,-.28,3,2.32,3.5,wood);
   if(!people.some(a=>a.role==='Widow'))person('widow',-6,0,-1,0x91453a,true);
   const boy=person('son',0,0,0,0x4d8e99,true,.72);
   if(!up)people[0].x=5;
   boy.rotation.z=up?1.57:0;
   q.stairs=true;
   q.child=boy;
   start(point(up?5:-5,up?'Lay him on the bed':'Reunite the family',up?'Elijah laid the child on his own bed in the upstairs room.':'The boy lived! The widow could hold her son again.',()=>{
     boy.position.set(up?5:-5,up?2.67:0,0);
   }));
 }else if(k==='prayer'){
   draw('bed',2,0,-1);const boy=person('son',2,.51,-1,0x4d8e99,true,.62);
   boy.rotation.z=1.57;
   q.motion.push(()=>{
     if(age>4){
       boy.rotation.z=Math.max(0,1.57-(age-4)*1.4);scene.background.setHex(0xf8bc80);
       if(!q.revived){q.revived=true;$('div').textContent='The LORD heard Elijah. Life returned to the child, and he lived!';if(Speech.on())Speech.say($('div').textContent);}
     }
   });
   q.until=5.2;
   start(point(1,'See the child alive','The LORD restored the child’s life.'));
 }else if(k==='witness'){
   fire(-3);draw('gate',4,0,-1);
   start(point(-3,'Listen to the jailer','He asked what he must do to be saved. Paul and Silas told him to believe in the Lord Jesus.'),
     point(4,'Go to the household','They spoke the word of the Lord to everyone in the house. The jailer washed their wounds.'));
 }

 else if(k==='voice'){
   const m=teacher(-4);m.rotation.y=1;
   const a=actor('angelA',4,white),b=actor('angelB',6,white);
   start(point(5,'Look inside the tomb','Two angels asked why she wept. Mary turned and saw a man she took for the gardener.',()=>{a.visible=b.visible=false;}),
    point(-3,'Turn toward the voice','Jesus called her by name. Mary knew Him and answered, “Rabboni” — Teacher!',()=>{people[0].m.rotation.y=-1.2;}));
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
   teacher(2);draw('gate',-5,0,-2);
   start(point(-4,'Hear the others’ report','Thomas said he needed to see the nail marks. Now Jesus stood before him.'),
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
   const m=teacher(-2);m.rotation.y=-1;
   const flock=[-4,0,5].map((x,i)=>draw(i?'sheep':'lamb',x,0,-.85));
   q.motion.push(()=>{m.position.x=people[0].x+1.35;flock.forEach((f,i)=>{if(i<q.turn)f.position.x=people[0].x-1.5-i*1.5;});});
   start(point(-4,'Listen by the lamb','Peter said he loved Jesus. Jesus told him to feed His lambs.'),
    point(0,'Walk beside Jesus','A second time Peter answered. Jesus told him to shepherd His sheep.'),
    point(5,'Hear the third question','Peter was grieved. Jesus knew his love. He told Peter to feed His sheep and follow Him, even to death.'));
 }else if(k==='pit'){
   draw('well',-2,0,-1);const robe=draw('cloth',4,0,-1);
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
   const b=people.some(a=>a.role==='Benjamin')?null:actor('benjamin',4,0xad6755);
   start(point(0,'Call the brothers near','Joseph told them God had sent him ahead to preserve life. Five more years of famine lay ahead.'),
     point(4,'Embrace Benjamin','Joseph and Benjamin wept together. Joseph kissed all his brothers. At last they spoke with him.',()=>{
       people.forEach((a,i)=>{a.m.position.x=4+(i?1:-1)*(.38+Math.max(0,i-1)*.95);a.m.rotation.y=i?-1.25:1.25;});
       if(b){b.position.set(4.38,0,.48);b.rotation.y=-1.25;}
     }));
 }else if(k==='report'){
   draw('king',4,0,-1);
   start(point(3,'Stand before Saul','David was Jesse’s son, the shepherd from Bethlehem. He had faced Goliath trusting the LORD.'));
 }
}
function encounterTick(q,dt,inputs,pressJump,pose,tap,end){
 if(q.wait){
   q.wait+=dt;
   if(q.wait<.65||!(pressJump||inputs.some(i=>i?.act||i?.jumpP)))return;
   if(q.turn===q.actions.length){end();return;}
   q.wait=0;focus.visible=true;return;
 }
 const [x,label,result,act]=q.actions[q.turn];
 if(q.deck)focus.position.y=.77;
 let winner=null;
 for(const a of people){
   const pad=inputs[a.p.slot],dx=pointer||pad?.mx||0;
   a.x=Math.max(-9,Math.min(9,a.x+dt*6*dx));
   if(q.deck)a.x=Math.max(-7,Math.min(0,a.x));
   const y=q.deck ? .77 : q.stairs ? .24*Math.max(0,Math.min(9,Math.floor(a.x+4.5)+1)):0;
   pose(a,a.x,y,dx<0?-1.25:1.25,Math.abs(dx));
   if(q.stairs){
     focus.position.y=goal>0?2.16:0;
     if(a===people[0])q.child.position.set(a.x+((kind==='upstairs'?1:-1)*.61),y+.88,1.11);
   }
   if(Math.abs(a.x-x)<1.55&&(pad?.act||pad?.jumpP||pressJump))winner=a;
 }
 const near=people.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b);
 setHint((Math.abs(near.x-x)<1.55?tap:near.x<x?'→':'←')+' · '+label);
 if(q.until&&age<q.until){setHint('Stay with Elijah');return;}
 if(q.deck&&q.turn===1){
   const pullers=people.filter(a=>a.x>-2&&(inputs[a.p.slot]?.mx>.2||inputs[a.p.slot]?.act||inputs[a.p.slot]?.jumpP||pointer>0||pressJump));
   q.meter=Math.min(1,q.meter+dt*.44*pullers.length+(winner ? .09 : 0));
   q.netAtShore.position.y=.38+q.meter*.48;
   setHint('→ Pull the net together · '+Math.round(q.meter*100)+'% · or tap '+tap);
   if(q.meter<1)return;
   winner=winner||pullers[0]||people[0];
 }
 if(winner&&age>.48){
   act?.();$('div').textContent=result;
   q.turn++;q.wait=.01;focus.visible=false;setHint('P'+(winner.p.slot+1)+' ✓ · '+tap+' to continue');
   if(Speech.on())Speech.say(result);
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
   const route=['bank','dash','ridge','path','lookout','pages'].includes(k);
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
       bank:[[-4,.6,4],[.5,1.4,3],[5,.8,3],[10,1.8,4],[15,1,3],[20,.5,4]],
       dash:[[-2,.6,5],[4,1.3,4],[8,1.95,3],[14,.85,5],[20,1.25,4]],
       ridge:[[-4,.75,4],[0,1.65,3],[5,2.65,4],[10,2.1,3],[15,1.25,4],[20,.7,4]],
       lookout:[[-5,.8,4],[-1,1.65,4],[3,2.55,4],[7,3.25,4],[12,3.9,6]],
       path:[[0,.7,4],[6,1.25,5],[12,.75,3],[18,.7,4]],pages:[[1,.5,3],[4,1.15,3],[7.5,1.9,4]]
     };
     rows[k].forEach(([x,y,w])=>add(x,y,w,k==='pages'?white:wood));
     if(k!=='lookout'&&k!=='pages'){
       for(const x of [0,6,12,goal-3])box(x,.3,0,.45,.6,3.3,0x914328);
     }
     q.top=k==='lookout'?3.9:k==='pages'?1.9:0;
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
     if(!people.some(a=>a.role==='Eli'))person('oldEli',6,.28,-.9,0xa97440);
     if(line.object==='elder'||line.object==='bed')prop.visible=false;
     if(k==='hush'||k==='listenFor')goal=-6;
     if(k==='echo'||k==='listenFor'||k==='third')people.forEach((a,i)=>a.x=6-i*.8);
     if(k==='echo'||k==='third')goal=-6;
     focus.position.x=goal;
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
       q.motion.push(t=>{m.rotation.y=-d*(.88+.18*Math.sin(t*1.2));m.scale.set(1.12,1.1+.02*Math.sin(t*2+d),1.12);});
     }
     if(k!=='rescue')person('Daniel',-.86,0,.08,0x2b6484);
     if(k==='vigil'||k==='call')person('messenger',1.05,0,0,white);
     for(let j=0;j<12;j++)box(-9.15+j*1.66,2.62,-.4,1.63,.48,3.3,j%2?0xb99878:0xc8a473);
     if(k==='vigil'){prop.position.set(4,2.86,-1);goal=0;}
     if(k==='call')prop.visible=false;
     if(k==='slide'||k==='call'||k==='vigil'){
       const crown=group(0,0,0);
       post(0,0,0,.39,.18,gold,crown);
       for(let j=0;j<7;j++)post(.32*Math.cos(j*.898),.13,.32*Math.sin(j*.898),.066,.18,gold,crown);
       q.crown=crown;
     }
     if(k!=='rescue'){q.floor=2.86;goal=0;prop.position.y=q.floor;focus.position.set(goal,q.floor,0);}
     if(k==='rescue'){goal=2;focus.position.x=goal;for(const d of [-1,1])post(2+d*.56,2.2,0,.055,4.4,wood);}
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
       for(let i=0;i<4;i++)draw('table',-3+i*2.05,0,-1.65);
       person('teacher',5,0,-1.4,white);
       if(k==='pass')draw('bowl',4,.16,-.6);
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
     if(!storm)q.hull.add(person('lakeTeacher',-2.55,.76,.16,white,false,.96));
     if(!storm&&['trim','beckon'].includes(k)){
       q.partner=skiff(7,-1.8);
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
       q.catch.visible=k==='trim'||k==='beckon';
     }
     if(storm&&['watch','reach','calm'].includes(k)){
       q.teacher=person('water',8,.68,0,white);
       if(k==='reach')q.peter=person('Peter',.67,.52,0,0xad4131);
     }
   }
 }
 function beatTick(dt,inputs,any,pressJump,incoming,tap,hop){
   const q=set,k=kind;
   q.motion.forEach(f=>f(S.gentleMotion?0:age));
   const right=inputs.some(i=>i?.mx>.28)||pointer>0;
   const left=inputs.some(i=>i?.mx<-.28)||pointer<0;
   const end=()=>{if(success)return;success=.01;focus.visible=false;setHint(line.action+' ✓');Audio.sfx('page');};
   const pct=()=>Math.round(Math.min(1,q.meter)*100)+'%';
   const pulse=()=>{if(!S.gentleMotion)api.bell?.(2);};
   function pose(a,x,y,dir,stride=0){
     a.m.position.set(x,y,a.m.position.z);a.m.rotation.y=dir;
     a.shadow.position.set(x,y+.04,a.m.position.z);a.band.position.set(x,y+2.31,a.m.position.z);
     if(q.crown&&a.role==='Darius')q.crown.position.set(x,y+1.7,a.m.position.z);
     api.posePerson(a.m,{dt,stride});
   }
   if(q.actions){encounterTick(q,dt,inputs,pressJump,pose,tap,end);return true;}
   if(q.sail){
     const storm=S.level.id==='6-6',strength=k==='calm'?Math.max(0,1-age/4):1;
     const wave=S.gentleMotion?0:Math.sin(2.5*age)*strength;
     const h=q.hull;
     if(k==='oars')h.position.x=-7+Math.min(1,q.meter)*11;
     h.position.y=.87+wave*(storm?.46:.16);
     h.rotation.z=wave*(storm?.145:.048)+(k==='castNet'?q.meter*.11:0);
     if(k==='trim'&&!S.gentleMotion){
       const dir=Math.sin(age*1.65)>0?-1:1;
       h.rotation.z=dir*((dir===1?right:left)?.05:.23)*strength;
     }
     q.waves.forEach((m,i)=>m.position.y=.14+(S.gentleMotion?0:Math.sin(2.5*age+i*.61)*.17*strength));
     people.forEach((a,i)=>{
       if(q.partner&&(a.role==='James'||a.role==='John')){
         pose(a,q.partner.position.x+(a.role==='James'?-.7:.7),q.partner.position.y+.76,-.8);
         a.m.position.z=a.band.position.z=q.partner.position.z;a.shadow.visible=false;return;
       }
       const x=(i-(people.length-1)/2)*1.14;
       pose(a,h.position.x+x,h.position.y+.76+x*h.rotation.z,k==="trim"&&a.role==="Simon Peter"?-1.1:1.1);a.shadow.visible=false;
     });
     if(q.net){q.net.position.y=.46+(k==='haul'?q.meter*1.55:k==='castNet'?(1-q.meter)*1.4+.95*Math.max(0,age-(q.filled||age)):1.08);q.net.position.y=Math.min(2.18,q.net.position.y);}
     if(k==='haul'||k==='castNet'){
       const haul=k==='haul';
       setHint((haul?'← Pull':'→ Lower')+' · '+pct()+' · or tap '+tap);
       q.meter=Math.min(1,q.meter+((haul?left:right)?dt*.46:0)+(any?.14:0));
       if(q.meter>=1){
         if(haul){setHint('Empty. They had fished all night.');q.wait??=age;if(age-q.wait>1.6)end();}
         else{
           if(!q.filled){q.filled=age;q.catch.visible=true;pulse();$('div').textContent='The catch was so great that the net began to break!';}
           setHint('So many fish! The net is tearing!');
           if(age-q.filled>1.85)end();
         }
       }
     }else if(k==='oars'){
       if(any||right&&age-q.beat>.44){q.beat=age;q.meter+=.085+Math.min(3,inputs.filter(i=>i?.mx>.2).length)*.023;}
       setHint('→ Row or tap '+tap+' · '+pct());if(q.meter>=1)end();
     }else if(k==='trim'){
       const direction=Math.sin(age*1.65)>0?-1:1;
       const steady=direction===1?right:left;
       if(steady||any||age>10&&incoming)q.meter+=dt*.44+(any?.059:0);

       if(q.partner)q.partner.position.x=6-q.meter*3;
       setHint('Balance the boat '+(direction>0?'→':'←')+' · '+pct()+' · or tap '+tap);if(q.meter>=1)end();
     }else if(k==='beckon'){
       if(!phase){
         setHint(tap+' · Wave to the partners');if(any&&age>.5){phase=1;pulse();}
       }else{
         setHint('← Bring them alongside · '+pct()+' · or tap '+tap);
         if(left||any)q.meter+=dt*.32+(any?.11:0);
         q.partner.position.x=7-4*Math.min(1,q.meter);if(q.meter>=1)end();
       }
     }else{
       if(k==='watch')q.teacher.position.x=Math.max(2,9-age*1.45);
       if(k==='reach'){
         q.teacher.position.x=4.8-Math.min(3,age*.66);
         q.peter.position.set(.8,.55-Math.max(0,1-Math.abs(age-3.5)/1.35)*1.07,.27);
       }
       if(k==='calm')q.teacher.position.set(h.position.x+2.4,h.position.y+.74,0);
       const wait=k==='calm'?4:5;
       setHint(age<wait?line.action:tap+' · '+(k==='reach'?'See them come aboard':'Continue'));
       if(age>=wait&&any)end();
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
         if(boost){api.bell(3);q.boostUntil=age+.7;}
         a.v=boost?9.75:8.6;a.buffer=a.grace=0;a.grounded=false;}
       a.x=Math.max(-10,Math.min(goal+1.6,a.x+dx*dt*6.7));
       if(!q.top)for(const x of [0,6,12])if(a.h<.58&&a.x>x-.39&&a.x<x+.38&&dx>0)a.x=x-.39;
       const last=a.h;a.v-=dt*18;a.h+=a.v*dt;
       let floor=0;
       for(const p of q.pads)if(Math.abs(a.x-p.x)<p.w/2+.21&&last>=p.y-.03)floor=Math.max(floor,p.y);
       a.grounded=a.v<=0&&a.h<=floor;
       if(a.grounded){a.h=floor;a.v=0;a.grace=.12;}else a.grace=Math.max(0,a.grace-dt);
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
         if(k!=='pages')end();
         else {a.landed=true;q.deadline??=age+30;}
       }
     });
     for(const a of people)if(a.x<lead-13){a.x=lead-7;a.h=3;a.v=0;}
     q.scroll=Math.max(-3,Math.min(goal-4,lead+3.8));
     if(q.deadline){
       if(age>=q.deadline||people.every(a=>a.landed||!a.p.joined||a.p.bubble?.crew))end();
       else setHint('Join your family on the Bible · '+Math.ceil(q.deadline-age)+'s');
     }else if(!success)setHint(q.boostUntil>age?'Together! Higher jump':('→ '+line.action+' · '+hop+' / Action to jump'+(people.length>1&&k!=='pages'?' · Jump close together for a boost':'')));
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
     if(!phase){phase=1;goal=6;focus.position.x=goal;api.bell?.(3);}
     setHint('Samuel!  → Run back to Eli');if(Math.abs(near.x-goal)<1.55)end();
   }else if(['hush','listenFor','kneel','vigil','dream','inspect'].includes(k)){
     const still=people.some(a=>Math.abs(a.x-goal)<1.65&&Math.abs(inputs[a.p.slot]?.mx||0)<.25)&&!pointer;
     q.meter=Math.min(1,q.meter+(still?dt/(k==='vigil'||k==='dream'?5:2.1):any?.22:0));
     if(k==='kneel'||k==='inspect')near.m.userData.storyActor&&(near.m.userData.storyActor.body.rotation.x=q.meter*.66);
     setHint(q.meter<1?'Stand still and listen · '+pct():tap+' · '+line.action);
     if(q.meter>=1&&any)end();
   }else if(['slide','basin','pass'].includes(k)){
     if(!phase){setHint(tap+' · '+line.action);if(any){phase=1;goal=4;focus.position.x=goal;}}
     else{
       q.meter=Math.min(1,q.meter+Math.max(0,incoming)*dt*.38+(any?.074:0));
       prop.position.set(-5+9*q.meter,(q.floor||0)+(k==='slide'?.15:1.12),.8);
       if(k==='slide')prop.rotation.z=-q.meter*6;
       people.forEach((a,i)=>pose(a,prop.position.x-1-i*1.25,q.floor||0,1.4,1));
       setHint('→ '+line.action+' · '+pct());if(q.meter>=1)end();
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
 </style><header><strong></strong><div aria-live="polite"></div><small></small></header><footer><b></b><br><button aria-label="Move left">◀</button><button aria-label="Move right">▶</button><button>Action</button><button aria-label="Read to me">♪ Read</button></footer>`;
 document.body.appendChild(hud);
 const $=s=>hud.querySelector(s),buttons=hud.querySelectorAll('button');
 let pointer=0,press=false,answer='',phase=0,runner=0,special,focus,shift=0;
 buttons.forEach((b,i)=>{
   if(i<2){b.onpointerdown=e=>{pointer=i?1:-1;b.setPointerCapture(e.pointerId);};b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>pointer=0;}
   else b.onclick=()=>{if(i===2)press=true;else read();};
 });
 function read(){Speech.say(line.role+'. '+$('div').textContent+' '+$('small').textContent+' '+$('b').textContent);}
 function setHint(str){if(answer!==str){answer=str;$('b').textContent=str;}}
 let leadSlot=null;
 function castLabel(){
   const seats=people.map(a=>'P'+(a.p.slot+1)+' '+(a.role||a.p.role.name)).join(' · ');
   const note=kind==='pages'?'':kind==='cross'?'Simon carried it. Helpers are just for our game.':
     people.some(a=>!a.role)?'Extra helpers are just for our game.':'';
   const driver=people[0].p,device=driver.device;
   const canPass=people.length>1&&script.steps[index+1]&&script.steps[index+1].kind!=='pages';
   const key=device==='kb1'?'Tab':device==='kb2'?']':'RB';
   const pass=canPass?(leadSlot!==null&&driver.slot!==leadSlot?'Next lead · P'+(leadSlot+1):'P'+(driver.slot+1)+' · '+key+' passes next part'):'';
   $('small').textContent=[people.length>1?seats:'',note,pass].filter(Boolean).join(' — ');
 }
 function layout(){
   if(stage)scene.remove(stage);
   stage=group(0,0,0,scene);
   const {place,object}=line;
   const team=S.players.filter(p=>p.joined);
   const seat=team.findIndex(p=>p.slot===leadSlot);
   if(seat>0&&kind!=='pages')team.push(...team.splice(0,seat));
   leadSlot=null;
   const roles=rolesFor(S.level.id,line,index,team.length);
   const dark=['dark','night','cave','calvary'].includes(place),sea=['sea','river','ark'].includes(place),green=['garden','field','river','dawn','tomb'].includes(place);
   sky=dark?0x26304d:place==='dawn'?0xffd7a8:place==='tomb'?0xc79280:0x9adce9;
   scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,34,60);
   sun.intensity=dark?.47:1.05;
   oval(-7,5,-12,1.1,1.1,1,0xffebbc);
   if(dark)for(let i=0;i<48;i++)oval((i*13.8%31)-15,3+(i*1.78%8),-14,.055,.055,.055,white);
   for(let i=-4;i<=4;i++)oval(i*5,-2,-10,6,4+Math.sin(8*i)*1.4,4,dark?0x433e53:green?0x6f945d:0xc2956c);
   ground=dark?0x685664:green?0x87a855:0xd6a36d;
   box(0,-2,0,36,3.95,14,sea?0x3587ae:ground);
   if(kind!=='rightNet')box(0,-.43,.3,29,.85,4.6,sea||place==='palace'?0xbd8556:dark?0x92756d:0xe6be82);
   for(let i=-12;i<=12;i++){
     if(sea)box(i,-.05,3.1+(i*7%3)*.3,.87,.05,.08,0x9adcef);
     if(kind==='rightNet')continue;
     if(sea||place==='palace')box(i,-.005,.3,.035,.05,4.6,wood);
     else oval(i,.04,2.35+.25*Math.sin(i*7),.23,.12,.15,i%3?ground:leaf);
   }
   if(['palace','town','street','veil'].includes(place)){
     for(let i=-3;i<=3;i++){
       const x=i*4.8,h=3+Math.abs(i%3)*1.12;
       if(place==='palace'||place==='veil'){
         post(x,2.8,-4,.55,6,white);box(x,5.67,-4,1.42,.47,1.42,gold);box(x,6.2,-4,4.8,.6,1.7,0xe2bc84);
       }else{
         box(x,h/2,-5,4.62,h,4,0xd19c69);box(x,h,-5,4.8,.22,4.1,0xffdfa0);
         box(x,1,-2.95,1.4,2,.1,wood);box(x,2.3,-2.6,2.3,.14,1.1,i%2?0xae3a44:0x278583).rotation.x=.2;
       }
     }
   }
   if(green||place==='night')for(const x of [-8,-4,1,8])tree(x,-4);
   if(place==='tomb'||place==='dawn'&&['7-4','7-5'].includes(S.level.id)){
     oval(5,1,-3,4,3.6,2,0xab8b6a);oval(5,1,-1.5,1.29,1.92,.64,black);
     box(-2,.46,-2,6,.95,.55,0xccab80);tree(-3,-2);
     if(object!=='stone')draw('stone',8,0,-.6);
   }
   if(place==='street')for(let i=0;i<7;i++)person('crowd'+i,i*2.55-8,0,-1.8,i%2?0x8d565e:0x338686,i%2===0,.88);
   if(place==='cave')for(let i=-4;i<=4;i++)oval(i*3,1,-4,2.6,3+Math.cos(i),2,0x51434b);
   if(place==='ark'){box(0,1,-3,22,2,1,wood);for(let i=-4;i<=4;i++)post(i*2.4,1,-2.5,.14,2.4,0x522e21);}
   if(place==='field')for(let i=-3;i<=3;i++)draw('grain',i*3,.02,-3);
   goal=kind==='sling'?-3:kind==='carry'||kind==='release'||kind==='cross'||kind==='seal'?-5:5;
   if(kind==='climb')for(let i=0;i<5;i++)box(i*2-3,.19*(i+1),0,2,.38*(i+1),4,0xae835e);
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
   if(kind==='sling')special=oval(-3,1,0,.16,.16,.16,0x968775);
   if(kind==='lift')special=draw(object==='bed'?'cloth':'bowl',5,0,.36);
   if(kind==='mark')special=group(5,0,.25);
   if(kind==='build')special=group(5,0,.75);
   focus=group(goal,0,0);
   const ring=mesh('ring',()=>new T.TorusGeometry(.82,.065,8,32),gold,0,.07,0,focus);ring.rotation.x=Math.PI/2;
   people=team.map((p,i)=>{
    const role=roles[i];
    let m;
    if(role){
      const id='part:'+i+':'+role;
      if(!cast.has(id)){
        const {robe,scarf,look}=costume(role,i);
        const actor=api.storyPerson(robe,scarf,.97,{...look,register:false});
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
    const band=box(0,2.26,0,.47,.105,.1,[0x60caff,0xff8383,0xc5e354,0xd0a3fa][p.slot]);band.visible=S.players.filter(p=>p.joined).length>1;
    const arms=m.userData.storyActor?.arms||['armL','armR'].map(id=>m.getObjectByName(id)).filter(Boolean);
    return {p,m,role,arms,shadow,band,x:kind==='meet'&&team.length>1?(i===0?4:-4-i): -7-i*.98,v:0,h:0};});
 }
 function next(){
  if(index>=0&&S.storyRoute&&S.tasks['scene'+index])S.tasks['scene'+index].count=1;
  if(++index===script.steps.length){
    hud.remove();Speech.stop();
    for(const g of geometries.values())g.dispose();
    for(const m of paints.values())m.dispose();
    for(const m of cast.values())m.traverse(o=>o.geometry?.dispose());
    S.episode=null;
    if(kind==='meet')S.level.onMeet?.(api);
    done();return;
  }
  line=script.steps[index];kind=line.kind;age=success=work=phase=step=progress=shift=runner=0;special=carried=null;
  layout();stageBeat();stageEncounter(set);if(!set.actions&&kind!=="pages"&&script===scripts[S.level.id])compose(set);
  $('strong').textContent=line.role+'   ·   '+(index+1)+' / '+script.steps.length+'   ·   '+script.passage;
  $('div').textContent=line.text;
  castLabel();
  setHint(line.action);
  if(Speech.on())read();
 }

 function tick(dt,inputs){
   age+=dt;
   const driver=inputs[people[0].p.slot];
   if(people.length>1&&script.steps[index+1]&&script.steps[index+1].kind!=='pages'&&(driver?.swap||driver?.swapBack)){
     const seat=Math.max(0,people.findIndex(a=>a.p.slot===leadSlot));
     leadSlot=people[(seat+(driver.swap?1:-1)+people.length)%people.length].p.slot;
     castLabel();
   }
   const go=inputs.some(i=>i?.act)||press;
   const jump=inputs.some(i=>i?.jumpP)||press;
   if(inputs.some(i=>i?.share))read();
   const any=go||jump;
   let incoming=pointer||inputs.find(i=>i&&Math.abs(i.mx)>.18)?.mx||0;
   const movingTogether=kind==='row'||phase&&['cross','seal','carry'].includes(kind);
   const key=people.some(a=>a.p.device.startsWith('gp'))?'Y':people[0].p.device==='kb2'?'Right Shift':'E';
   const tap=(key==='E'&&people.some(a=>a.p.device==='kb2')?'E or Right Shift':key)+' / Action',hop=key==='Y'?'A':key==='E'?'Space':'Enter';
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
       prop.rotation.z=-Math.max(0,Math.min(1,(success-.5)*1.75))*1.57;
     }
     if(kind==='release')prop.position.set(-5+success*8,1+Math.sin(success*1.7)*2,-success*1.6);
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
     a.m.rotation.y=kind==='seal'&&phase?-1.3:dx<0?-1.27:1.15;
     a.shadow.position.set(a.x,.042+floor,a.m.position.z);
     a.band.position.set(a.x,2.3+a.h+floor,a.m.position.z);
     api.posePerson(a.m,{dt,stride:Math.abs(movingTogether?incoming:dx),headPitch:kind==='cross'?.23:0});
     if(movingTogether||!a.role)a.arms.forEach((arm,j)=>{
       arm.rotation.x=movingTogether?-1.36+(j?.12:0):Math.sin(age*10+j*Math.PI)*.49*Math.abs(dx);
     });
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
   const win=()=>{success=.01;focus.visible=false;setHint(line.action+'   ✓');if(!S.level.solemn)Audio.sfx('page');};
   if(movingTogether){
      const left=kind==='seal';
      setHint(kind==='row'?'Stroke with '+tap+' or hold →':left?'← Push together':'→ '+line.action);
      if(shift>=(left?2.99:kind==='row'?11.95:10.99))win();
   }else if(!close){
      setHint((nearest.x<goal?'→ ':'← ')+line.action+(kind==='run'?' · Jump with '+hop+' / Action':''));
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
       if(shot){if(Math.abs(v-.5)<zone||++work>=3){special.userData.meter.visible=false;win();}}
     }else if(kind==='signal'){
       const pattern=index%2?[1,-1,1]:[-1,1,1];
       setHint(line.action+' · '+pattern.map((d,i)=>i<step?'✓':d===1?'→':'←').join('  '));
       const d=inputs.some(i=>i&&Math.sign(i.mx)===pattern[step])?pattern[step]:Math.sign(incoming);
       if(d===pattern[step]&&age-work>.24){step++;work=age;api.bell(step);if(step===3)win();}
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
         if(++step===count)win();else api.bell(step);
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
 function render(renderer){
   const aspect=innerWidth/Math.max(1,innerHeight),w=Math.min(14,Math.max(set.sail?10.8:7.5,aspect*6.6)),h=w/aspect;
   const mid=Math.max(-6,Math.min(6,people.reduce((n,a)=>n+a.x,0)/people.length));
   const x=kind==='pages'||set.actions&&w>=10?0:set.pads.length?set.scroll:w>=11||set.sail?0:mid*.72;
   camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();
   const y=kind==='lookout'?Math.max(0,Math.min(2.1,set.scroll*.2)):0;
   camera.position.set(x,8+y,25);camera.lookAt(x,2.45+y,0);renderer.render(scene,camera);
 }
 next();
 return {tick,render,get roles(){return people.map(a=>a.role||null);},get line(){return line;},get index(){return index;},get progress(){return {meter:set.meter,roleCount:people.length,lead:people[0].p.slot,turn:set.turn,goal,phase,shift,step,x:people[0].x,success};}};
}
// A bonus can still be collected and counted, but it never holds the Bible closed.
const required={
 '1-2':{fruit:[1,'Listen at the tree'],lamps:null},
 '1-4':{crystals:null},
 '2-1':{pack:[1,'Load the caravan'],camp:[1,'Raise the first tent together']},
 '8-6':{listen:[1,'Sing in the prison'],gather:[1,'Stay with the prisoners by the ring'],light:null},
 '2-6':{gifts:null},
 '5-5':{bricks:null,see:[1,'Stay for the officials’ inspection']},
 '3-4':{bundles:null},
 '3-6':{route:[3,'Prepare the camp for the third day']},
 '5-4':{lamps:null},
 '6-5':{gather:[12,'Return to the hill as the baskets fill']},
 '6-1':{sheep:[2,'Watch over two sheep']},
 '7-3':{prepare:[1,'Take the basin and towel upstairs'],lamps:[1,'Join the disciples at supper']},
 '7-5':{spices:[1,'Reach the open tomb with your spices']},
 '7-2':{prepare:[1,'Welcome Jesus at the house'],restore:[1,'Show what fourfold means']},
 '8-7':{friends:[2,'Stand with Gaius and Aristarchus in the theater']},
 '8-9':{marks:null},
 '8-10':{lamps:[7,'Write to the seven churches']},
 '8-12':{water:[3,'Listen to the witnesses among the palms']},
 '8-13':{look:[3,'Witness the rider, rebellion and judgment']}
};
function prepare(L,tasks){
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


window.SQJourney={scripts,begin,rolesFor,gardenCast,prepare};
})();
