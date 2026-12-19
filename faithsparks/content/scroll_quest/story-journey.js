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
episode('1-2','after','Genesis 3:1–24',
 'garden|Adam|hide|tree|Shelter behind the tree|The serpent deceived Eve. She and Adam ate the forbidden fruit. They tried to hide from God.',
 'garden|Eve|walk|cloth|Come out of hiding|God called them. They blamed others. God judged their sin and made clothes for them.',
 'night|Adam|run|gate|Leave the garden|Death had entered the world. God guarded the way back to the tree of life.');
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
episode('2-1','after','Genesis 15:1–6',
 'night|Abram|walk|tent|Step outside the tent|Abram still had no child of his own. God brought him outside.',
 'night|Abram|seek|star|Look up at the stars|God promised Abram more descendants than he could count. Abram believed the LORD.');
episode('2-4','altar','Genesis 22:5–14',
 'hill|Isaac|carry|wood|Carry the wood up the hill|The servants stayed behind. Isaac asked his father where the lamb was. Abraham said God would provide.',
 'hill|Abraham|walk|altar|Stand beside Isaac|Abraham bound Isaac and raised the knife. The angel of the LORD stopped him.',
 'hill|Abraham|seek|ram|Look for the ram in the thicket|Abraham offered the ram in place of his son. Isaac lived.');
episode('2-2','start','Genesis 24:10–21',
 'desert|Abraham’s servant|rest|well|Stop at the well to pray|The servant asked God to show him the right woman through an offer to water his camels.',
 'desert|Rebekah|lift|well|Draw water for the traveler|Rebekah gave him a drink. Then she offered to draw enough water for all his camels.');
episode('2-3','start','Genesis 28:10–17',
 'hill|Jacob|run|rock|Find a place before sunset|Jacob fled from his brother. He was alone on the way to Haran.',
 'night|Jacob|rest|rock|Rest your head on the stone|God would show Jacob in a dream that he was not alone.');
episode('2-5','start','Genesis 41:14–36',
 'palace|Joseph|signal|grain|Pair the two dream patterns|Pharaoh saw seven thin cows devour seven healthy ones. Then seven thin ears swallowed seven good ears.',
 'palace|Joseph|walk|king|Explain both dreams to Pharaoh|Joseph said God gave the answer. Seven years of plenty would be followed by seven years of famine.',
 'desert|Joseph|build|store|Open the storehouses for grain|Pharaoh put Joseph in charge of preparing Egypt for the famine.');
episode('2-6','brothers','Genesis 44–45',
 'desert|Judah|seek|cup|Look in Benjamin’s sack|Joseph’s steward found the silver cup. Would the brothers abandon Benjamin as they once abandoned Joseph?',
 'palace|Judah|walk|king|Offer to stay in his place|Judah begged to be the servant instead. He could not bear to bring his father more grief.',
 'palace|Joseph|walk|family|Tell your brothers who you are|Joseph wept, revealed his name and embraced Benjamin. God had sent Joseph ahead to preserve life.');
episode('3-1','after','Exodus 2:5–10',
 'river|Moses’ sister|hide|reeds|Watch from the bank|Pharaoh’s daughter opened the basket. The baby cried and she had compassion on him.',
 'river|Moses’ sister|walk|queen|Offer to find a nurse|The princess agreed. The girl knew just whom to call.',
 'river|Moses’ sister|run|family|Bring the baby’s own mother|His mother nursed him. Later Pharaoh’s daughter took him as her son and named him Moses.');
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
episode('3-5','after','Exodus 16:19–30; 17:1–7',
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
episode('4-2','after','1 Samuel 3:10–18',
 'night|Samuel|rest|bed|Listen to the LORD|God said judgment was coming on Eli’s family. Eli knew what his sons were doing and had not restrained them.',
 'town|Samuel|lift|gate|Open the doors at dawn|Samuel was afraid to tell Eli what he had heard.',
 'town|Samuel|walk|elder|Tell Eli the whole message|Eli asked Samuel to hide nothing. Samuel told him everything.');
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
episode('5-6','window','Daniel 6:10–23',
 'town|Daniel|rest|window|Kneel toward Jerusalem|Daniel kept praying three times a day despite the decree. His enemies reported him.',
 'palace|Darius|walk|rock|Seal the lions’ den|The king tried to save Daniel but could not change the law. Daniel was thrown in.',
 'cave|Daniel|rest|lion|Spend the night among the lions|God sent his angel and shut the lions’ mouths. The king could not sleep.');
episode('5-7','start','Esther 3:8–15; 4:1–17',
 'palace|Royal scribe|mark|scroll|Read the sealed decree|Haman plotted to kill every Jew in the kingdom. The order went out under the king’s seal.',
 'town|Mordecai|run|gate|Bring the warning to the palace gate|Mordecai mourned and sent word to Esther. Going to the king uninvited could cost her life.',
 'palace|Esther|walk|scroll|Send word to fast for three days|Esther decided to go to the king even if she died.');
episode('5-8','start','Nehemiah 4:7–20; 6:1–16',
 'town|Lookout|climb|tower|Watch for enemies at the wall|Enemies planned to attack Jerusalem. The people prayed and set a watch day and night.',
 'town|Trumpeter|signal|horn|Call the families to the threatened place|Some worked and others guarded them. Nehemiah told the families to assemble when they heard the trumpet.');
episode('6-1','town','Luke 2:15–20',
 'night|Shepherd|seek|manger|Find the child lying in a manger|The shepherds found Mary and Joseph and the baby, just as the angel had said.',
 'night|Shepherd|run|family|Tell what you heard|The people marveled. Mary kept these things in her heart. The shepherds returned praising God.');
episode('6-7','court','Matthew 2:3–9',
 'palace|Scribe|seek|scroll|Find the prophecy about Bethlehem|Herod was disturbed by news of a king. The priests and scribes told him where the Christ would be born.',
 'palace|Wise man|walk|gate|Set out for Bethlehem|Herod asked for a report about the child. The star went ahead of the travelers.');
episode('6-2','after','Matthew 2:13–23',
 'desert|Joseph|rest|tent|Stay in Egypt|Herod ordered the boys two years old and younger in Bethlehem and the surrounding area killed. Families grieved.',
 'night|Joseph|walk|star|Listen to the warning in a dream|After Herod died, Joseph was told to return. He feared the new ruler in Judea. God warned him in a dream.',
 'hill|Joseph|run|house|Take the family to Nazareth|The family made their home in Galilee.');
episode('6-4','ramps','Luke 5:1–11',
 'sea|Simon Peter|row|boat|Put out into deep water|They had worked all night and caught nothing. Jesus told Simon to let down the nets.',
 'sea|Simon Peter|net|fish|Lower the net|At Jesus’ word so many fish filled the net that it began to break.',
 'sea|James|row|boat|Bring the second boat alongside|They filled both boats. Jesus called Simon to catch people. They left everything and followed him.');
episode('6-3','roof','Mark 2:3–12',
 'town|Friend|lift|bed|Lower the mat through the opening|Four people brought a man who could not walk. Jesus forgave his sins. The scribes questioned his authority.',
 'town|Healed man|carry|bed|Pick up your mat and walk home|Jesus commanded the man to rise. He stood up before everyone and walked out carrying his bed.');
episode('6-5','seat','John 6:8–13',
 'field|Andrew|walk|bread|Bring the boy’s lunch to Jesus|There were five barley loaves and two small fish. How could that feed so many?',
 'field|Disciple|carry|bread|Take the bread Jesus gives you|Jesus gave thanks and supplied the food. Everyone could eat as much as they wanted.');
episode('6-6','shelter','Matthew 14:22–33',
 'sea|Disciple|row|boat|Row against the wind|The waves battered the boat. The disciples saw Jesus walking on the water and were afraid.',
 'sea|Disciple|seek|jesus|Look between the waves|Peter went to Jesus on the water. Frightened by the wind, he sank and cried out. Jesus caught him immediately.',
 'sea|Disciple|rest|boat|Worship aboard the boat|Jesus and Peter came aboard and the wind died down. The disciples recognized the Son of God.');
episode('7-1','start','Luke 10:25–37 • A parable',
 'desert|Traveler|walk|rock|Look down the road|Jesus told of a traveler robbed, beaten and left half dead. A priest and a Levite passed him by.',
 'desert|Samaritan|run|bed|Cross the road to the wounded man|The Samaritan had compassion. He stopped to care for the man.');
episode('7-2','prepare','Luke 19:1–10',
 'town|Zacchaeus|mark|scroll|Set aside half for the poor|The crowd complained that Jesus had come to a sinner’s home. Zacchaeus promised half his goods to the poor.',
 'town|Zacchaeus|build|coin|Show fourfold repayment|Zacchaeus pledged four times what he had taken by fraud. Jesus came to seek and save the lost.');
episode('7-3','lamps','John 13:1–30; Luke 22:14–23',
 'palace|Peter|rest|bowl|Listen as Jesus takes the towel|Peter objected. Jesus washed the disciples’ feet and taught them to serve each other.',
 'palace|Disciple|carry|bread|Pass the bread around the table|Jesus gave thanks and spoke of his body given for them and the cup of the new covenant in his blood.',
 'night|Disciple|walk|gate|Watch Judas go out|Jesus said one of them would betray him. Judas left. It was night.');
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
episode('7-5','spices','Luke 24:1–12',
 'dawn|Women from Galilee|walk|stone|Look at the entrance|On the first day of the week the women returned. The stone had already been rolled away.',
 'dawn|Women from Galilee|seek|linen|Look inside the tomb|The body of Jesus was gone. Two men in shining clothes told them Jesus had risen. They remembered his words.');

episode('8-1','start','Acts 1:6–14; 2:1–12',
 'hill|Disciple|walk|cloud|Look up as Jesus ascends|Jesus told his followers they would be witnesses. A cloud received him out of their sight.',
 'town|Visitor|signal|family|Listen for words you understand|At Pentecost the Holy Spirit filled the disciples. Visitors heard God’s mighty works in their own languages.');
episode('8-2','start','Acts 6:1–7',
 'town|Disciple|seek|scroll|Check the daily distribution|Some widows were being overlooked. The apostles called the disciples together to solve the problem.',
 'town|Stephen|walk|family|Come forward with the seven|The community chose seven men. The apostles prayed and laid hands on them.');
episode('8-3','catch','Acts 8:26–40',
 'desert|Philip|run|scroll|Listen to the official reading|The Ethiopian official was reading about a sheep led to slaughter. Who was Isaiah describing?',
 'desert|Philip|walk|elder|Explain the passage|Philip began with that Scripture and told him the good news about Jesus.',
 'river|Ethiopian official|seek|reeds|Find water along the road|The official asked to be baptized. He went on his way rejoicing.');
episode('8-4','start','Acts 9:1–9',
 'desert|Saul|run|gate|Travel toward Damascus|Saul planned to arrest followers of Jesus. Suddenly a light from heaven surrounded him.',
 'hill|Saul|rest|star|Listen to Jesus|Saul fell. Jesus asked why Saul persecuted him. When Saul stood up he could not see.');
episode('8-5','start','Acts 12:1–11',
 'palace|Believer|walk|gate|Hear what has happened|Herod had James killed with a sword. Now Peter was in prison, guarded by soldiers.',
 'night|Believer|run|house|Reach Mary’s house|The church prayed earnestly for Peter. He was asleep between two soldiers.');
episode('8-6','gather','Acts 16:25–34',
 'cave|Paul|signal|gate|Call to the jailer|The doors were open. Thinking the prisoners had fled, the jailer was about to take his life. Paul called out that everyone was there.',
 'cave|Jailer|rest|family|Ask how to be saved|Paul and Silas told him to believe in the Lord Jesus. They spoke the word of the Lord to his household.');
episode('8-7','books','Acts 19:23–41',
 'town|Craft worker|walk|coin|Listen to Demetrius|The silversmith feared losing income from making shrines. He stirred up anger against Paul’s teaching.',
 'town|Disciple|run|gate|Warn Paul to stay outside|The crowd dragged Gaius and Aristarchus into the theater. Friends warned Paul against going in.',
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
 'garden|John|walk|family|Listen to the elder|A crowd beyond counting came out of great suffering. The Lamb would shepherd them. God would wipe away every tear.');
episode('8-13','start','Revelation 19–20 • John’s vision',
 'dark|John|climb|tower|See the rider called Faithful and True|The beast and false prophet were defeated. John saw Satan bound for a thousand years, then released and finally judged.',
 'palace|John|walk|scroll|See the books opened|The dead stood before the great white throne and were judged. The book of life was opened.',
 'night|John|mark|scroll|Record the end of death|Death and hell were cast into the lake of fire. This is the second death. Those absent from the book of life were cast there too.');
episode('8-9','after','Revelation 21–22 • John’s vision',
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
 '6-4':[['Simon Peter','James','John','Fisherman']], '6-5':[['Andrew','Boy','Philip','Disciple'],['Andrew','Disciple 1','Philip','Disciple 2']],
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
 '8-7':[four('Craft worker'),four('Disciple'),['Town clerk','Gaius','Aristarchus']],
 '8-8':[['Sailor','Paul','Julius','Aristarchus'],['Soldier','Paul','Julius','Aristarchus'],['Sailor','Paul','Julius','Aristarchus']],
 '8-10':[null], '8-11':[null], '8-12':[null], '8-13':[null], '8-9':[null]
};
function rolesFor(id,line,index,count){
 const rows=companies[id];
 const row=rows?.[Math.min(index,rows.length-1)];
 if(!row||line.kind==='spring'||line.kind==='listen')return [line.role];
 if(count===1)return [line.role==='Women from Galilee'?row[0]:line.role];
 const roles=row.slice(0,count);
 if(row.indexOf(line.role)>=count)roles[count-1]=line.role;
 return roles;
}
function costume(name,i){
 const female=/^Eve$|Rebekah|Widow|Abigail|Esther|sister|daughter|mother|Mary|Joanna|Woman|Rahab|Miriam|wife|Daughter|Mother|Ruth/.test(name);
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
     if(king||big)rod(0,1.98*s,0,.46*s,.26*s,gold);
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
 function read(){Speech.say(line.role+'. '+line.text+' '+$('small').textContent+' '+$('b').textContent);}
 function setHint(str){if(answer!==str){answer=str;$('b').textContent=str;}}
 function layout(){
   if(stage)scene.remove(stage);
   stage=group(0,0,0,scene);
   const {place,object}=line;
   const team=S.players.filter(p=>p.joined);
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
   box(0,-.43,.3,29,.85,4.6,sea||place==='palace'?0xbd8556:dark?0x92756d:0xe6be82);
   for(let i=-12;i<=12;i++){
     if(sea)box(i,-.05,3.1+(i*7%3)*.3,.87,.05,.08,0x9adcef);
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
   if(place==='tomb'||place==='dawn'){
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
  layout();
  $('strong').textContent=line.role+'   ·   '+(index+1)+' / '+script.steps.length+'   ·   '+script.passage;
  $('div').textContent=line.text;
  const seats=people.map(a=>'P'+(a.p.slot+1)+' '+(a.role||a.p.role.name)).join(' · ');
  const note=kind==='cross'?'Luke 23:26 names Simon as the carrier. Extra helpers are just for our game.':
    people.some(a=>!a.role)?'Extra helpers are just for our game.':'';
  $('small').textContent=[people.length>1?seats:'',note].filter(Boolean).join(' — ');
  setHint(line.action);
  if(Speech.on())read();
 }

 function tick(dt,inputs){
   age+=dt;
   const go=inputs.some(i=>i?.act)||press;
   const jump=inputs.some(i=>i?.jumpP)||press;
   if(inputs.some(i=>i?.share))read();
   const any=go||jump;
   let incoming=pointer||inputs.find(i=>i&&Math.abs(i.mx)>.18)?.mx||0;
   const movingTogether=kind==='row'||phase&&['cross','seal','carry'].includes(kind);
   const key=people.some(a=>a.p.device.startsWith('gp'))?'Y':people[0].p.device==='kb2'?'Right Shift':'E';
   const tap=(key==='E'&&people.some(a=>a.p.device==='kb2')?'E or Right Shift':key)+' / Action',hop=key==='Y'?'A':key==='E'?'Space':'Enter';
   press=false;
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
   if(line.object==='curtain')prop.children.slice(1).forEach((m,i)=>{m.position.x=(i?1:-1)*Math.min(1.62,age*.67);});
   const lead=people[0],active=people.filter(a=>a.p.joined);
   if(kind==='cross'&&!phase)prop.position.x=-1;
   if(kind==='cross'&&phase)lead.m.userData.storyActor.body.rotation.x=.16;
   if(movingTogether){
     const direction=kind==='seal'?-1:1;
     if(kind==='row'){
       if(any||Math.abs(incoming)>.3&&age-work>.38){work=age;progress=Math.min(12,progress+1.18);}
       shift=Math.min(progress,shift+dt*4.1);carried.position.x=-7+shift;
     }else{
       const help=inputs.filter(i=>i&&Math.abs(i.mx)>.22).length;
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
       const v=(Math.sin(age*2.4)+1)/2;
       if(kind==='net')special.position.y=1-v;
       setHint((Math.abs(v-.5)<.22?'● NOW · ':'○ Wait for gold · ')+tap+' · '+line.action);
       if(!special.userData.meter){
          const g=special.userData.meter=group(goal,3.03,0);
          box(0,0,0,3,.18,.13,black,g);box(0,0,.1,1.32,.2,.13,gold,g);
          oval(0,0,.28,.14,.19,.14,white,g);
       }
       special.userData.meter.children[2].position.x=(v-.5)*3;
       if(any){if(Math.abs(v-.5)<.22||++work>=3){special.userData.meter.visible=false;win();}}
     }else if(kind==='signal'){
       const pattern=index%2?[1,-1,1]:[-1,1,1];
       setHint(line.action+' · '+pattern.map((d,i)=>i<step?'✓':d===1?'→':'←').join('  '));
       const d=Math.sign(incoming);
       if(d===pattern[step]&&age-work>.24){step++;work=age;api.bell(step);if(step===3)win();}
       people.forEach(a=>a.x=Math.min(goal+1,Math.max(goal-1,a.x)));
     }else if(['lift','build','mark'].includes(kind)){
       const count=line.object==='coin'?4:3;
       setHint(tap+' · '+line.action+'   '+step+'/'+count);
       if(any){
         if(kind==='lift')special.position.y=line.object==='bed'?2-step:.64*(step+1);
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
   const aspect=innerWidth/Math.max(1,innerHeight),w=Math.min(14,Math.max(7.5,aspect*6.6)),h=w/aspect;
   const mid=Math.max(-6,Math.min(6,people.reduce((n,a)=>n+a.x,0)/people.length));
   const x=w>=11?0:mid*.72;
   camera.left=-w;camera.right=w;camera.top=h;camera.bottom=-h;camera.updateProjectionMatrix();
   camera.position.set(x,8,25);camera.lookAt(x,2.45,0);renderer.render(scene,camera);
 }
 next();
 return {tick,render,get roles(){return people.map(a=>a.role||null);},get line(){return line;},get index(){return index;},get progress(){return {goal,phase,shift,step,x:people[0].x,success};}};
}
window.SQJourney={scripts,begin,rolesFor,gardenCast};
})();
