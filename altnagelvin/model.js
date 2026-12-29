// Geometry, materials and collision data for the office. The lighting in lightmap.jpg is baked from exactly this
// geometry: after moving or resizing anything here, the lightmap has to be baked again.
function buildModel(T){
const PI=Math.PI,HID=new Set([0,1,3,5,10,12,13,14,15,17,18,19,21,23,24,25,28,30,31,32,33,35,36,37,40,42,43,44,45,47,56,61,96,103,104,106,108,113,115,116,117,118,120,121,122,124,126,127,128,131,133,134,135,136,138,139,140,143,145,146,147,148,150,159,164,196,203,204,206,208,213,215,216,217,218,220,221,222,224,226,227,228,231,233,234,235,236,238,239,240,243,245,248,250,259,299,306,307,309,311,316,318,319,320,321,323,324,325,327,329,330,331,334,336,337,338,339,341,342,343,346,348,349,350,351,353,357,362,402,409,410,411,412,414,415,419,421,422,423,424,426,427,430,431,438,439,440,441,442,443,445,446,448,449,451,452,456,457,458,459,460,461,462,463,464,465,468,469,470,471,472,473,474,478,483,529,530,532,533,540,541,542,543,544,545,546,547,548,550,551,553,554,558,559,560,561,562,563,564,565,566,570,571,572,573,574,575,576,580,623,631,632,633,634,635,642,643,644,645,646,647,648,649,650,652,653,655,656,660,661,662,663,664,665,666,667,668,672,673,674,675,676,677,678,682,726,734,735,737,738,745,746,747,748,749,750,751,752,753,755,756,758,759,763,764,765,766,767,768,770,771,772,775,776,777,778,779,780,785,790,806,828,836,837,838,839,840,842,844,847,848,849,850,851,852,854,855,856,857,860,861,863,866,867,868,869,890,891,892,893,896,897,898,899,903,904,905,906,909,913,914,915,916,917,918,921,923,924,930,933,940,941,942,943,946,947,948,949,952,954,955,976,977,978,979,983,984,985,986,987,988,989,991,996,998,999,1000,1001,1003,1004,1005,1007,1009,1010,1011,1014,1016,1017,1018,1019,1021,1022,1023,1026,1028,1030,1031,1033,1037,1042,1047,1079,1086,1087,1089,1091,1092,1094,1096,1098,1099,1100,1101,1102,1103,1105,1106,1107,1108,1109,1110,1111,1112,1117,1118,1119,1120,1121,1123,1125,1126,1128,1132,1135,1136,1137,1138,1139,1142,1143,1145,1149,1150,1151,1154,1155,1156,1157,1178,1179,1180,1184,1185,1186,1188,1189,1191,1193,1198,1200,1201,1202,1203,1204,1205,1206,1209,1213,1218,1219,1220,1221,1222,1223,1224,1226,1227,1228,1229,1231,1232,1234,1235,1236,1238,1239,1240,1241,1242,1244,1245,1248,1249,1250,1251,1252,1254,1255,1256,1257,1258,1261,1265,1266,1267,1268,1269,1270,1271,1274,1275,1276,1277,1278,1279,1280,1281,1282,1283,1285,1286,1287,1288,1289,1290,1291,1292,1293,1294,1295,1298,1299,1301,1302,1303,1304,1305,1307,1308,1309,1310,1311,1312,1314,1315,1316,1317,1318,1320,1321,1322,1323,1324,1328,1330,1331,1332,1333,1334,1335,1338,1339,1341,1344,1345,1346,1347,1356,1368,1369,1370,1371,1374,1375,1376,1377,1381,1382,1383,1385,1387,1389,1390,1391,1392,1394,1395,1396,1397,1399,1400,1403,1404,1406,1407,1408,1409,1410,1412,1413,1414,1415,1417,1418,1420,1421,1422,1424,1425,1426,1427,1432,1433,1434,1437,1438,1439,1457,1476,1478,1479,1480,1481,1484,1488,1490,1491,1492,1493,1494,1496,1497,1499,1500,1502,1503,1505,1506,1507,1508,1509,1511,1512,1513,1514,1515,1517,1518,1519,1520,1521,1523,1524,1526,1527,1529,1532,1533,1534,1535,1538,1539,1540,1541,1544,1546,1547,1558,1568,1569,1570,1571,1574,1575,1576,1577,1578,1579,1580,1581,1583,1584,1585,1586,1587,1589,1590,1591,1592,1593,1594,1596,1597,1598,1599,1600,1603,1604,1605,1606,1607,1609,1610,1611,1612,1613,1614,1615,1616,1617,1618,1620,1621,1622,1623,1624,1628,1629,1630,1631,1635,1636,1637,1640,1642,1643,1664,1665,1666,1667,1669,1671,1672,1673,1674,1675,1676,1677,1679,1680,1681,1682,1683,1685,1686,1688,1689,1690,1691,1692,1694,1695,1696,1697,1700,1702,1703,1722,1724,1725,1726,1727,1728,1730,1731,1732,1733,1734,1735,1736,1737,1738,1740,1741,1742,1743,1744,1746,1747,1748,1750,1753,1756,1758,1762,1768,1770,1771,1772,1773,1774,1776,1777,1778,1779,1780,1782,1783,1784,1785,1787,1788,1789,1790,1791,1793,1794,1795,1796,1797,1798,1800,1801,1802,1803,1804,1808,1809,1810,1811,1814,1815,1816,1817,1853,1873,1891,1909,1925,1945,1963,1970,1981,1997,2017,2035,2037,2042,2053,2069,2089,2114,2125,2141,2161,2179,2186,2197,2213,2233,2251,2258,2269,2285,2305,2330,2357,2377,2395,2396,2421,2423,2446,2458,2459,2460,2461,2485,2487,2509,2510,2550,2573,2584,2585,2611,2613,2635,2636,2667,2671,2672,2673,2674,2675,2676,2691,2695,2696,2697,2698,2699,2700,2715,2719,2720,2721,2722,2723,2724,2739,2743,2744,2745,2763,2767,2768,2769,2787,2791,2792,2793,2794,2795,2796,2815,2816,2817,2818,2819,2820,2835,2839,2840,2841,2842,2843,2844,2859,2863,2864,2865,2866,2867,2868,2883,2887,2888,2889,2890,2891,2892,2907,2911,2912,2913,2914,2915,2916,2931,2935,2936,2937,2938,2939,2940,2955,2959,2960,2961,2962,2963,2964,2980,2983,2984,2985,2990,2995,3003,3007,3008,3009,3010,3011,3012,3031,3032,3033,3034,3035,3036,3051,3055,3056,3057,3058,3059,3060,3075,3079,3080,3081,3082,3099,3105,3119,3123,3127,3128,3129,3130,3145,3146,3147,3151,3152,3154,3159,3166,3171,3173,3178,3182,3183,3186,3190,3195,3198,3202,3204,3207,3214,3219,3222,3228,3245,3250,3251,3252,3253,3256,3257,3259,3260,3262,3263,3264,3266,3268,3271,3274,3280,3282,3286,3287,3305,3307,3309,3310,3311,3314,3326,3328,3340,3352,3362,3364,3376,3386,3388,3400,3410,3412,3422,3424,3436,3448,3458,3459,3460,3464,3466,3469,3471,3478,3543,3544,3549,3550,3555,3556,3561,3562,3567,3568,3573,3574,3579,3580,3585,3586,3591,3592,3597,3598,3603,3604,3609,3610,3615,3616,3622,3627,3642,3720,3721,3747,3753,3756,3758,3796,3847,3856,3858,3862,3868,3898,3914,3915,3916,3918,3920,3922,3926,3928,3930,3932,3936,3938,3942,3943,3944,3947,3948,3949,3950,3953,3954,3956,3960,3962,3979,3980,3982,3983,3985,3986,3989,3990,3991,3992,3993,3995,3996,3997,3998,3999,4000,4001,4003,4004,4007,4009,4010,4013,4015,4016,4019,4021,4022,4023,4025,4026,4027,4028,4029,4031,4032,4033,4035,4036,4037,4040,4046,4048,4050,4052,4053,4054,4056,4058,4059,4060,4064,4066,4070,4072,4074,4076,4078,4080,4082,4084,4088,4090,4093,4095,4096,4097,4098,4099,4101,4102,4103,4105,4108,4109,4110,4111,4116,4123,4141,4142,4145,4146,4147,4148,4151,4152,4153,4154,4157,4158,4159,4161,4162,4163,4164,4165,4167,4168,4170,4171,4173,4174,4176,4177,4180,4182,4183,4186,4189,4191,4192,4194,4195,4198,4200,4203,4204,4206,4207,4209,4212,4213,4215,4216,4217,4218,4219,4221,4222,4224,4227,4228,4231,4233,4234,4236,4237,4238,4240,4242,4243,4244,4246,4249,4250,4252,4255,4256,4257,4258,4260,4263,4266,4267,4269,4275,4276,4278,4281,4285,4288,4291,4294,4302,4305,4306,4308,4309,4312,4315,4316,4317,4318,4321,4323,4333,4336,4339,4342,4345,4348,4353,4356,4359,4362,4365,4369,4372,4374,4375,4376,4377,4378,4380,4381,4383,4384,4386,4387,4388,4389,4393,4408,4414,4424,5042,5048,5049,5050,5052,5053,5055,5056,5061,5234,5235,5240,5241,5247,5252,5253,5258,5259,5265,5271,5276,5277,5282,5283,5288,5289,5294,5295,5300,5301,5306,5307,5312,5313,5318,5319,5324,5325,5330,5331,5336,5337,5342,5343,5348,5349,5354,5355,5360,5361,5367,5381,5397,5399,5400,5401,5402,5403,5409,5415,5421,5500,5505,5528,5530,5534,5540,5546,5552,5558,5564,5570,5576,5578,5585,5586,5588,5590,5591,5592,5594,5596,5597,5598,5609,5610,5615,5616,5618,5621,5622,5630,5633,5634,5645,5646,5648,5650,5651,5652,5660,5662,5663,5664,5666,5668,5669,5670,5681,5682,5687,5688,5690,5693,5694,5700,5705,5706,5711,5712,5716,5717,5718,5726,5729,5730,5741,5742,5744,5747,5753,5754,5759,5760,5765,5766,5771,5772,5774,5776,5777,5783,5786,5788,5789,5790,5801,5802,5807,5808,5819,5820,5825,5826,5828,5831,5832,5844,5846,5848,5850,5858,5861,5862,5867,5868,5873,5874,5876,5877,5878,5879,5880,5885,5886,5888,5891,5892,5902,5903,5904,5906,5908,5909,5910,5921,5922,5924,5927,5928,5936,5938,5939,5940,5951,5952,5954,5956,5957,5958,5966,5968,5969,5970,5976,5978,5980,5981,5993,5994,5996,5998,6005,6006,6014,6017,6018,6026,6028,6029,6030,6040,6041,6042,6050,6053,6054,6064,6065,6077,6080,6083,6084,6092,6094,6095,6096,6100,6101,6102,6110,6112,6113,6114,6122,6123,6125,6137,6138,6144,6149,6150,6155,6156,6158,6162,6170,6172,6173,6174,6180,6185,6186,6190,6191,6197,6198,6203,6204,6209,6210,6212,6215,6224,6226,6227,6228,6236,6240,6248,6252,6269,6270,6278,6281,6284,6290,6293,6294,6305,6311,6312,6317,6318,6326,6328,6329,6341,6350,6353,6354,6365,6368,6370,6371,6380,6384,6386,6389,6390,6394,6395,6396,6407,6410,6412,6413,6422,6425,6426,6437,6444,6446,6450,6461,6462,6464,6466,6467,6468,6476,6485,6486,6488,6492,6497,6498,6503,6504,6515,6516,6521,6522,6527,6528,6530,6532,6536,6540,6548,6551,6560,6562,6575,6578,6580,6581,6590,6593,6594,6602,6604,6617,6618,6623,6626,6629,6646,6648,6656,6666,6671,6672,6674,6677,6678,6689,6690,6695,6696,6704,6707,6719,6720,6722,6728,6731,6732,6740,6742,6743,6744,6752,6761,6762,6764,6766,6767,6768,6773,6774,6776,6778,6780,6788,6791,6794,6796,6797,6798,6806,6808,6809,6818,6820,6822,6832,6834,6850,6859,6860,6862,6866,6884,6912,6913,6915,6918,6924,6939,6945,7573,7580,7581,7582,7583,7586,7592,7765,7766,7771,7772,7777,7778,7783,7784,7789,7790,7795,7796,7801,7802,7807,7808,7814,7827,7828,7833,7834,7839,7840,7845,7846,7858,7906,7918,7923,7927,7946,7947,7949,7952,7956,7958,7959,7961,7964,7968,7971,7973,7976,7977,7980,7983,7990,8007,8008,8009,8025,8026,8027,8041,8044,8045,8047,8050,8051,8053,8056,8058,8059,8062,8064,8069,8071,8075,8076,8082,8083,8086,8088,8094,8099,8101,8104,8105,8111,8112,8113,8117,8118,8119,8123,8124,8125,8129,8130,8131,8135,8136,8137,8140,8141,8142,8147,8148,8153,8154,8159,8160,8165,8166,8170,8172,8173,8177,8183,8184,8189,8190,8191,8194,8195,8201,8202,8203,8206,8207,8208,8209,8212,8213,8214,8215,8218,8219,8220,8221,8224,8226,8231,8237,8238,8239,8243,8244,8245,8249,8250,8251,8254,8255,8256,8261,8262,8266,8267,8274,8281,8284,8285,8292,8293,8296,8299,8302,8305,8308,8331,8332,8335,8338,8356,8374,8392,8411,8413,8417,8435,8453,8471,8489,8491,8495,8513,8531,8549,8568,8569,8574,8575,8580,8581,8586,8587,8592,8593,8598,8599,8604,8605,8610,8611,8616,8617,8622,8623,8628,8629,8634,8635,8640,8641,8646,8647,8652,8653,8658,8659,8664,8665,8671,8676,8677,8682,8683,8688,8689,8695,8700,8701,8707,8712,8715,8735,8738,8739,8740,8741,8743,8749,8755,8767,8776,8777,8778,8779,8781,8787,8793,8799,8805,8821,8890,8925,8926,8931,8932,8937,8938,8943,8944,8949,8950,8956,8961,8962,8967,8968,8973,8974,8980,8989,8995,9001,9007,9013,9019,9025,9031,9037,9043,9062,9071,9072,9079,9080,9081,9082,9084,9090,9092,9096,9100,9102,9120,9121,9123,9124,9126,9132,9138,9144,9162,9164,9165,9167,9170,9173,9179,9184,9185,9203,9205,9207,9208,9210,9216,9222,9228,9246,9247,9248,9249,9250,9252,9253,9258,9264,9268,9270,9288,9290,9291,9293,9299,9305,9311,9329,9331,9332,9333,9334,9335,9337,9341,9347,9352,9353,9371,9374,9375,9376,9377,9378,9380,9386,9392,9397,9399,9400,9401,9402,9403,9409,9415,9428,9434,9440,9446,9452,9458,9464,9470,9476,9482,9488,9515,9521,9527,9533,9539,9545,9551,9557,9563,9577,9625,9752,9755,9773,9778,9779,9789,9790,9791,9797,9798,9801,9802,9803,9807,9808,9809,9811,9816,9825,9827,9831,9832,9850,9851,9852,9854,9855,9856,9860,9861,9862,9864,9869,9878,9880,9884,9885,9903,9904,9905,9907,9908,9909,9913,9914,9915,9917,9922,9931,9933,9937,9938,9956,9957,9958,9960,9961,9962,9965,9968,9980,9989,9992,10001,10004,10016,10028,10037,10040,10047,10049,10050,10051,10052,10061,10062,10064,10065,10071,10072,10074,10077,10078,10080,10081,10083,10084,10086,10094,10099,10102,10104,10107,10110,10129,10130,10133,10134,10135,10136,10137,10139,10147,10152,10155,10157,10160,10163,10182,10183,10184,10186,10188,10189,10191,10192,10201,10203,10213,10215,10225,10227,10237,10239,10240,10241,10249,10251,10252,10259,10264,10265,10266,10270,10271,10272,10275,10289,10299,10301,10311,10313,10323,10325,10335,10336,10337,10342,10344,10345,10348,10354,10360,10366,10372,10378,10384,10390,10396,10402,10408,10413,10414,10420,10426,10428,10432,10438,10444,10449,10455,10461,10467,10473,10479,10482,10485,10489,10503,10505,10513,10524,10525,10530,10531,10536,10537,10543,10548,10549,10554,10555,10560,10561,10566,10567,10572,10573,10578,10579,10584,10585,10591,10597,10671,10677,10683,10689,10694,10717,10723,10729,10730,10738,10756,10757,10765,10771,10777,10786,10793,10861,10873,10877,10883,10891,10898,10911,10912,10913,10914,10915,10916,11359,11376,11381,11398,11460,11461,11468,11478,11479,11481,11482,11483,11484,11485,11487,11488,11489,11491,11492,11493,11546,11551,11552,11558,11561,11565,11567,11568,11570,11571,11573,11585,11591,11597,11609,11615,11618,11621,11625,11627,11628,11629,11630,11631,11633,11645,11651,11657,11669,11675,11681,11685,11687,11688,11690,11691,11693,11707,11713,11719,11731,11737,11740,11743,11747,11749,11750,11751,11752,11753,11755,11767,11773,11779,11791,11797,11798,11799,11800,11801,11803,11809,11815,11821,11831,11833,11837,11839,11854,11855,11856,11860,11861,11863,11866,11868,11870,11874,11877,11878,11883,11884,11887,11890,11892,11893,11895,11904,11905,11908,11909,11910,11916,11928,11934,11940,11942,11946,11949,11952,11954,11955,11956,11957,11966,11972,11978,11990,11996,12002,12008,12011,12014,12016,12017,12018,12019,12027,12033,12039,12051,12057,12063,12065,12066,12067,12068,12069,12075,12081,12093,12096,12099,12102,12121,12128,12133,12137,12138,12139,12141,12144,12145,12147,12153,12159,12165,12171,12177,12183,12189,12195,12197,12199,12201,12207,12212,12213,12215,12216,12217,12218,12219,12233,12239,12245,12257,12263,12269,12274,12275,12277,12278,12279,12280,12281,12293,12299,12305,12317,12323,12325,12327,12336,12340,12342,12343,12345,12346,12348,12362,12368,12374,12386,12392,12398,12402,12404,12405,12407,12408,12410,12423,12429,12435,12447,12453,12459,12463,12465,12466,12467,12468,12469,12471,12483,12489,12495,12507,12513,12519,12523,12525,12526,12528,12529,12531,12545,12551,12557,12569,12575,12578,12584,12591,12595,12596,12598,12599,12601,12602,12603,12608,12614,12615,12617,12667,12668,12673,12674,12897,12900,12903,13545,13551,13555,13556,13557,13560,13563,13565,13566,13568,13569,13575,13577,13584,13590,13596,13602,13608,13614,13620,13626,13632,13638,13644,13650,13656,13662,13668,13690,13703,13706,13712,13719,13727,13733,13739,13745,13751,13757,13763,13769,13772,13855,13863,13866,13868,13872,13886,13889,13892,13895,13898,13907,13928,13934]); // faces that are never seen
/* ---------- Dimensions, metres. x = east, z = south ---------- */
const H=2.6,W=.12,EYE=1.62;
const RAMP_LEN=8,RAMP_DEG=12,RISE=RAMP_LEN*Math.tan(RAMP_DEG*PI/180),RZ=6.12+RAMP_LEN,GL=-RISE-.14; // corridor ramp; GL = ground level at its foot
const R={ // clear floor rectangles: x0,z0,x1,z1
  corridor:[11.5,6.12,12.5,RZ], lobby:[10,4.3,13.02,6], storage:[11.02,1.18,13.02,4.18],
  main:[0,0,10,6], recess:[10,1.9,10.9,3.9], office:[-2.12,2,-.12,6], dark:[10.12,-2.94,15.12,1.06], entry:[10.9,14.24,13.1,16.4], hall:[13.22,13.32,18.2,17.4], offices:[18.32,14.1,23.5,15.8], other:[6.9,14.4,10.78,16.3], front:[14.5,17.4,17,20]};
const ROOMS=[ // key,name,size,stand x,z,look x,z,label x,z
  ['hall','Entrance hall','4 × 5 m',15.75,17,15.5,13.4,16,15.4],
  ['corridor','Corridor',`1 × ${RAMP_LEN} m, ${RAMP_DEG}° slope`,12,15.3,12,5,12,11.2],
  ['storage','Storage','2 × 3 m',12,3.75,12.1,1.2,12.1,2.8],
  ['main','Main space','6 × 10 m',9.6,4.7,0,2.5,5,3],
  ['recess','Alcove','',8.3,3.1,10.9,2.88],
  ['dark','Darkroom','4 × 5 m',10.75,.35,13.6,-1.5,12.7,-1],
  ['office','Dad’s office','2 × 4 m',-1.25,5.45,-.75,2.4,-1.1,4]];
const floorY=(z,x=12)=>x>13.16&&z>13.2?-RISE:z>6.12?-RISE*Math.min(1,(z-6.12)/RAMP_LEN):0;



/* ---------- Small drawn textures: signs, posters, prints, screens ---------- */
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const sign=(t,w,h,bg='#12306b')=>tex(cv(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font=`600 ${h*.34}px Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';const L=t.split('|');L.forEach((q,i)=>g.fillText(q,w/2,h*(.5+(i-(L.length-1)/2)*.4)))}));
const poster=(hd,fig)=>(g,w,h)=>{g.fillStyle='#fdfdfb';g.fillRect(0,0,w,h);g.fillStyle=hd;g.fillRect(0,0,w,h*.17);g.fillStyle='#fff';g.fillRect(w*.06,h*.045,w*.62,h*.035);g.fillRect(w*.06,h*.105,w*.4,h*.018);
 for(let c=0;c<3;c++)for(let y=0;y<26;y++){if(y>7&&y<17)continue;g.fillStyle=y%9===0?hd:'#9aa1ab';g.fillRect(w*(.05+c*.32),h*(.21+y*.029),w*(.27-(rnd()*.07)),h*(y%9===0?.016:.009))}
 for(let c=0;c<3;c++){g.save();g.translate(w*(.05+c*.32),h*.44);fig(g,w*.27,h*.24,c);g.restore()}};
const figs=[(g,w,h,c)=>{g.fillStyle=['#e7edf5','#1b2430','#e7edf5'][c];g.fillRect(0,0,w,h);if(c===1){g.strokeStyle='#cfe0ee';for(let i=0;i<5;i++){g.lineWidth=3;g.beginPath();g.ellipse(w/2,h*.55,w*.36-i*5,h*.42-i*6,0,3.5,5.9);g.stroke()}}else for(let i=0;i<5;i++){g.fillStyle=i%2?'#ff4f00':'#12306b';g.fillRect(w*(.1+i*.17),h*(.9-.15*(i+1-c)),w*.11,h*.15*(i+1-c))}},
 (g,w,h,c)=>{g.fillStyle='#eef1ee';g.fillRect(0,0,w,h);g.strokeStyle=['#0c8a4a','#c81e1e','#12306b'][c];g.lineWidth=3;g.beginPath();for(let x=0;x<=w;x+=3)g.lineTo(x,h*(.6-.35*Math.sin(x/w*3+c)*Math.exp(-c*.3)));g.stroke()}];
const art=[poster('#12306b',figs[0]),poster('#0c6a5a',figs[1]),poster('#a8380a',figs[0])].map(f=>tex(cv(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.save();g.translate(14,14);g.scale((w-28)/w,(h-28)/h);f(g,w,h);g.restore()})));
const photo=[0,1,2,3].map(k=>tex(cv(96,120,(g,w,h)=>{g.fillStyle='#eee';g.fillRect(0,0,w,h);const l=g.createLinearGradient(0,8,0,h);l.addColorStop(0,'#bbb');l.addColorStop(1,'#444');g.fillStyle=l;g.fillRect(8,8,w-16,h-16);g.fillStyle='#222';g.beginPath();g.moveTo(8,h-8);for(let x=8;x<=w-8;x+=8)g.lineTo(x,h*(.55+.13*Math.sin(x*.07*(k+1)+k)));g.lineTo(w-8,h-8);g.fill()})));


const desktop=k=>cv(1024,640,(g,w,h)=>{const F=(c,x,y,W,H)=>{g.fillStyle=c;g.fillRect(x,y,W,H)},Tx=(t,x,y,s=13,c='#222',f='Helvetica,Arial')=>{g.fillStyle=c;g.font=s+'px '+f;g.fillText(t,x,y)};
 let l=g.createLinearGradient(0,0,w,h);l.addColorStop(0,'#5a6f8c');l.addColorStop(1,'#33435a');g.fillStyle=l;g.fillRect(0,0,w,h);
 F('#ececec',0,0,w,22);['File','Edit','Image','Layer','Select','Filter','View','Window'].forEach((t,i)=>Tx(t,40+i*58,16));Tx('Tue 14:52',930,16);
 const win=(x,y,W,H,t)=>{g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=18;g.shadowOffsetY=6;F('#b9b9b9',x,y,W,H);g.shadowColor='transparent';l=g.createLinearGradient(0,y,0,y+22);l.addColorStop(0,'#dcdcdc');l.addColorStop(1,'#a9a9a9');g.fillStyle=l;g.fillRect(x,y,W,22);['#c9695f','#d3ab55','#7fae62'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x+13+i*17,y+11,5,0,7);g.fill()});Tx(t,x+W/2-t.length*3.4,y+16,12)};
 win(96,40,660,570,k?'conference_poster_A0.tif @ 25%':'ward_block_1962.tif @ 66.7%');F('#6a6a6a',98,62,656,546);
 if(k){g.save();g.translate(250,72);g.scale(350/256,526/256);poster('#0c5a4c',figs[1])(g,256,256);g.restore()}
 else{l=g.createLinearGradient(0,80,0,590);l.addColorStop(0,'#cfcfcb');l.addColorStop(.6,'#8f8f8b');l.addColorStop(1,'#4c4c49');g.fillStyle=l;g.fillRect(122,80,608,510);
  F('#5c5c58',300,150,120,330);F('#3f3f3c',420,170,26,310);F('#b9b9b4',446,200,240,280);for(let i=0;i<10;i++){F('#45474a',446,212+i*27,240,12);for(let q=0;q<15;q++)F(q%3?'#5c5f63':'#83858a',450+q*16,214+i*27,11,8)}for(let i=0;i<9;i++)F('#2c2c2a',330,170+i*32,26,9);
  F('#2f2f2c',122,470,190,60);F('#a8a8a2',122,462,190,9);for(let i=0;i<4;i++)F('#c9c9c2',150+i*42,482,20,22);l=g.createLinearGradient(0,520,0,590);l.addColorStop(0,'#77776f');l.addColorStop(1,'#53534d');g.fillStyle=l;g.fillRect(122,528,608,62);
  for(let i=0;i<9000;i++){g.fillStyle=rnd()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';g.fillRect(122+rnd()*608,80+rnd()*510,2,2)}}
 F('#c4c4c4',10,40,68,420);for(let i=0;i<22;i++){F('#a2a2a2',15+(i%2)*30,50+(i>>1)*30,26,26);F('#4a4a4a',22+(i%2)*30,57+(i>>1)*30,12,12)}F('#111',18,400,28,28);F('#fff',32,414,28,28);
 for(let p=0;p<3;p++){const y=40+p*190;F('#c4c4c4',780,y,232,178);F('#a9a9a9',780,y,232,16);if(p===0){F('#222',790,y+26,212,104);g.fillStyle='#bbb';g.beginPath();g.moveTo(790,y+130);for(let i=0;i<=212;i+=3)g.lineTo(790+i,y+130-88*Math.exp(-(((i-80)/38)**2))-50*Math.exp(-(((i-160)/22)**2))*(.8+.4*rnd()));g.lineTo(1002,y+130);g.fill()}else for(let i=0;i<5;i++){F(i===1&&p===2?'#7d95b5':'#d9d9d9',788,y+24+i*29,216,26);F('#777',794,y+27+i*29,24,20);Tx(['Curves 1','Dust + scratches','Levels','Copy','Background'][i],828,y+42+i*29,12)}}});

/* ---------- Materials ---------- */
const pend=[],load=(n,srgb)=>{const t=new T.TextureLoader(buildModel.mgr).load('tex/'+n+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
const grunge=load('grunge');
const defs={},m={},ALB={carpet:[.036,.115,.112],wall:[.59,.51,.34],ceil:[.5,.45,.32],door:[.055,.018,.009],oak:[.2,.09,.035],ply:[.32,.175,.07],fabric:[.11,.042,.018],clad:[.034,.024,.018],brick:[.155,.08,.047],stone:[.195,.15,.095],pave:[.13,.13,.095],tar:[.09,.09,.083],grass:[.07,.105,.025],ward:[.22,.24,.245]};
const M=(color,rough=.8,o={})=>{const q=new T.MeshStandardMaterial({color,roughness:rough,...o});q.userData.env=o.envMapIntensity??1;return q};
const TX=(n,rough,k=1,o={})=>M('#ffffff',rough,{map:load(n,1),...(n==='ward'?{}:{normalMap:load(n+'_n'),normalScale:new T.Vector2(k,k)}),...o});
const GR=(c,r,o={})=>M(c,r*1.5,{roughnessMap:grunge,...o}); // painted or moulded surface with uneven sheen
Object.assign(m,{carpet:TX('carpet',1,1,{color:'#eef0ee',envMapIntensity:.25,side:T.DoubleSide}),wall:TX('wall',.7,.42),ceil:TX('ceil',.95,1),door:TX('door',.42,.7),oak:TX('oak',.45,.6),ply:TX('ply',.55,.6),fabric:TX('fabric',1,1,{envMapIntensity:.3}),
 lino:TX('lino',.42,.5),clad:TX('clad',.9,1),cladg:TX('clad',.9,1,{color:new T.Color(3.3,3.5,2.9)}),cladb:TX('clad',.9,1,{color:new T.Color(2.5,2.0,1.45)}),brick:TX('brick',.95,1),stone:TX('stone',.95,1),pave:TX('pave',.85,1),tar:TX('tar',.9,.8),grass:TX('grass',1,1,{envMapIntensity:.2}),ward:TX('ward',.6),
 white:GR('#b5af9d',.6),plastic:GR('#c3b897',.42),key:GR('#cdc6b0',.45),skirt:GR('#a89d80',.4),frame:GR('#3a2a1f',.5),timber:GR('#4d3022',.6),felt:M('#33343a',.95),kerb:M('#8b887f',1),
 blind:M('#b8ae90',.85,{side:T.DoubleSide}),steel:GR('#8f9191',.32,{metalness:1}),alu:GR('#b9bbbc',.36,{metalness:.9}),dark:GR('#262522',.45),body:GR('#8d8674',.45),pale:GR('#b3aa92',.45),black:GR('#121212',.35),
 olive:GR('#7d7a5e',.42),paper:M('#d8d1ba',.9),card:M('#8a6a42',.95),navy:GR('#27313c',.6),matg:GR('#26443a',.75),org:GR('#96481c',.5),mug:GR('#a34a24',.25),exred:GR('#8f1a14',.3),cork:M('#8d673c',1),chalk:M('#c9c2ad',.9),
 exit:M('#0c6a3c',.6,{emissive:'#0c6a3c',emissiveIntensity:.12}),lampy:M('#000',.4,{emissive:'#ffdc8c',emissiveIntensity:1.1}),amber:GR('#7a4a12',.3),tv:M('#07080a',.09),lamp:M('#000',.4,{emissive:'#fff0cf',emissiveIntensity:1.15}),lampoff:GR('#9c9478',.4),red:M('#200',.4,{emissive:'#ff2408',emissiveIntensity:1.6}),led:M('#000',.4,{emissive:'#7dff9a',emissiveIntensity:1}),
 light:M('#000',.4,{emissive:'#eef4ff',emissiveIntensity:.9}),water:M('#1a1c1c',.06),screen:M('#050607',.25,{emissive:'#27406b',emissiveIntensity:.35}),lens:M('#0a0c14',.04),
 glass:M('#7d8a86',.04,{transparent:true,opacity:.12,depthWrite:false}),moss:M('#3d4a22',1)});
for(const[k,c]of[['scr0',0],['scr1',1]])m[k]=M('#040404',.22,{emissive:'#ffffff',emissiveMap:tex(desktop(c)),emissiveIntensity:.42});
m.cap=new T.MeshBasicMaterial({color:'#ff4f00',toneMapped:false});m.slab=new T.MeshBasicMaterial({color:'#17386f',toneMapped:false});
m.sgh=M('#ffffff',.5,{map:sign('← Medical Photography|Other offices →',1024,230,'#26364f')});m.sgn=M('#ffffff',.5,{map:sign('Medical|Photography',512,200,'#26364f')});m.sgd=M('#ffffff',.5,{map:sign('Darkroom',512,130,'#26364f')});m.sgo=M('#ffffff',.5,{map:sign('MEDICAL PHOTOGRAPHY',1024,120,'#26364f')});
m.clock=M('#ffffff',.5,{map:tex(cv(256,256,(g,w)=>{g.fillStyle='#ddd6bf';g.fillRect(0,0,w,w);g.translate(128,128);g.fillStyle='#222';g.font='600 30px Arial';g.textAlign='center';g.textBaseline='middle';for(let i=1;i<13;i++)g.fillText(i,Math.sin(i*PI/6)*92,-Math.cos(i*PI/6)*92);for(let i=0;i<60;i++){g.save();g.rotate(i*PI/30);g.fillRect(-1,-120,2,i%5?6:11);g.restore()}for(const[a,l,t]of[[2.87*PI/6,58,8],[52*PI/30,86,5]]){g.save();g.rotate(a);g.fillRect(-t/2,-l,t,l+14);g.restore()}g.fillStyle='#8f1a14';g.save();g.rotate(1.1);g.fillRect(-1,-92,2,110);g.restore()}))});
m.memo=M('#ffffff',.9,{side:T.DoubleSide,map:tex(cv(128,180,(g,w,h)=>{g.fillStyle='#d9d2bc';g.fillRect(0,0,w,h);g.fillStyle='#4a4a48';g.fillRect(12,14,64,7);for(let i=0;i<15;i++){g.fillStyle='rgba(60,60,58,.55)';g.fillRect(12,34+i*9,70+rnd()*34,2.4)}}))});
m.bg=M('#8d9296',.95,{side:T.DoubleSide});m.crt=M('#101513',.07);m.cmat=M('#ffffff',.55,{map:(()=>{const t=tex(cv(1536,1024,(g,w,h)=>{g.fillStyle='#2b5546';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.fillStyle=rnd()>.5?'rgba(255,255,255,.03)':'rgba(0,0,0,.05)';g.fillRect(rnd()*w,rnd()*h,3,3)}const L=(c,l)=>{g.strokeStyle=c;g.lineWidth=l};for(let i=0;i<=58;i++){L(i%2?'rgba(214,214,150,.28)':'rgba(222,222,160,.75)',i%2?1:2);g.beginPath();g.moveTo(24+i*25.6,24);g.lineTo(24+i*25.6,h-24);g.stroke()}for(let i=0;i<=38;i++){L(i%2?'rgba(214,214,150,.28)':'rgba(222,222,160,.75)',i%2?1:2);g.beginPath();g.moveTo(24,24+i*25.6);g.lineTo(w-24,24+i*25.6);g.stroke()}g.fillStyle='rgba(222,222,160,.8)';g.font='14px Arial';for(let i=1;i<29;i++)g.fillText(i*10,16+i*51.2,18);for(let i=0;i<70;i++){const x=rnd()*w,y=rnd()*h,a=rnd()<.5?0:PI/2,l=60+rnd()*380;L('rgba(12,28,22,.35)',1);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l+rnd()*8);g.stroke()}}));t.wrapS=t.wrapT=T.RepeatWrapping;return t})()});
m.chart=M('#ffffff',.8,{map:tex(cv(192,128,(g,w,h)=>{g.fillStyle='#14161a';g.fillRect(0,0,w,h);'#735244 #c29682 #627a9d #576c43 #8580b1 #67bdaa #d67e2c #505ba6 #c15a63 #5e3c6c #9dbc40 #e0a32e #383d96 #469449 #af363c #e7c71f #bb5695 #0885a1 #f3f3f2 #c8c8c8 #a0a0a0 #7a7a79 #555555 #343434'.split(' ').forEach((c,i)=>{g.fillStyle=c;g.fillRect(5+i%6*31,5+(i/6|0)*30.5,27,27)})}))});
art.forEach((t,i)=>m['art'+i]=M('#e6e0cc',.6,{map:t,side:T.DoubleSide}));photo.forEach((t,i)=>m['ph'+i]=M('#e8e2cf',.4,{map:t,side:T.DoubleSide}));
['#2a7f9c','#9c2a62','#a8902a','#1c1c1c'].forEach((c,i)=>m['ink'+i]=GR(c,.4));
const EMIT={lamp:[1,.9,.68],lampy:[1,.80,.42],red:[1,.045,.008],light:[.85,.93,1],scr0:[.55,.6,.66],scr1:[.6,.65,.62],exit:[.02,.12,.06]},NOLM=['cap','slab','glass'],WOOD=['door','oak','ply'];ALB.lino=[.23,.18,.105];ALB.cladg=[.11,.085,.052];ALB.cladb=[.085,.048,.026];ALB.cmat=[.03,.09,.06];
const WORLD={carpet:1/.8,wall:1/1.2,ceil:1/1.2,lino:1/.6,clad:1/.96,cladg:1/.96,cladb:1/.96,brick:1/.9,stone:1/2.4,ward:1/6,grass:1/2,tar:1,pave:1/1.2,fabric:4};

/* ---------- Batched geometry. Every flat face or tube is a chart in one shared lightmap ---------- */
const G={},grpOf=n=>G[n]??=Object.assign(new T.Group,{name:n});['base','ceil','cap','ext','yard','out','roof'].forEach(grpOf);
const batch=new Map,charts=[];let grp='base',OX=0,OZ=0,OY=0,SH=0,DEN=62;const at=(x=0,z=0,y=0)=>{OX=x;OZ=z;OY=y}; // SH: floor and ceiling edges follow the ramp, window edges stay level
const chartsOf=g=>{const p=g.parameters||{},n=g.attributes.position.count;switch(g.type){
 case'PlaneGeometry':return[[n,p.width,p.height]];
 case'CylinderGeometry':{const s=p.radialSegments,r=Math.max(p.radiusTop,p.radiusBottom),q=[[s*p.heightSegments*6,2*PI*r,p.height]];if(!p.openEnded)q.push([s*3,2*r,2*r],[s*3,2*r,2*r]);return q}
 case'SphereGeometry':return[[n,2*PI*p.radius,PI*p.radius]];case'TubeGeometry':return[[n,p.path.getLength(),2*PI*p.radius]];case'BoxGeometry':return[0,1,2,3,4,5].map(i=>[n/6,...[[p.depth,p.height],[p.width,p.depth],[p.width,p.height]][i>>1]])}return g.userData.ch||[[n,1,1]]};
const add=(mat,geo,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const src=geo;geo=geo.index?geo.toNonIndexed():geo;const ch=src.userData.ch||chartsOf(Object.assign(geo,{parameters:src.parameters,type:src.type}));const u=geo.attributes.uv,u1=new T.BufferAttribute(new Float32Array((src.userData.uv1||u.array)),2);geo.setAttribute('uv1',u1);
  geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x+OX,y+OY,z+OZ),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(1,1,1)));
  if(SH){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>2.45||y<.2)p.setY(i,y+floorY(p.getZ(i)))}}
  const q=WORLD[mat];if(q){const p=geo.attributes.position,n=geo.attributes.normal;for(let i=0;i<p.count;i+=3){let nx=0,ny=0;for(let j=0;j<3;j++){nx+=Math.abs(n.getX(i+j));ny+=Math.abs(n.getY(i+j))}for(let j=i;j<i+3;j++){const X=p.getX(j),Y=p.getY(j),Z=p.getZ(j);ny>1.8?u.setXY(j,X*q,Z*q):nx>1.5?u.setXY(j,Z*q,Y*q):u.setXY(j,X*q,Y*q)}}}
  const k=grp+'|'+mat;if(!batch.has(k))batch.set(k,[]);batch.get(k).push(geo);
  if(!NOLM.includes(mat)){let o=0;for(const[n,w,h]of ch){charts.push({u1,o,n,w,h,d:DEN,i:charts.length});o+=n}}};
// box with a small rounded edge that catches the light; r=0 for a plain one
const rbox=(mat,r,x0,y0,z0,x1,y1,z1,rx=0,ry=0,rz=0)=>{const S=[x1-x0,y1-y0,z1-z0],g0=r?new T.BoxGeometry(...S,3,3,3):new T.BoxGeometry(...S),g=g0.toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,N=p.count/6,uv1=new Float32Array(p.count*2),wd=WOOD.includes(mat),ou=rnd(),ov=rnd();
  if(r)for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],e=v.map((q,a)=>Math.abs(Math.abs(q)-S[a]/2)<1e-5?Math.sign(q):0),l=Math.hypot(...e);v.forEach((q,a)=>v[a]=Math.sign(q)*(S[a]/2-r)+e[a]/l*r);p.setXYZ(i,...v);n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
  for(let i=0;i<p.count;i++){const f=Math.floor(i/N)>>1,[a,b]=[[2,1],[0,2],[0,1]][f],A=(a?a>1?p.getZ(i):p.getY(i):p.getX(i)),B=(b>1?p.getZ(i):b?p.getY(i):p.getX(i));uv1[i*2]=A/S[a]+.5;uv1[i*2+1]=B/S[b]+.5;if(wd)S[a]>=S[b]?u.setXY(i,A+ou,B+ov):u.setXY(i,B+ou,A+ov);else u.setXY(i,A+ou,B+ov)}
  g.userData={uv1,ch:[0,1,2,3,4,5].map(i=>[N,...[[S[2],S[1]],[S[0],S[2]],[S[0],S[1]]][i>>1]])};add(mat,g,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,rx,ry,rz)};
const SHARP=['wall','clad','cladg','cladb','lamp','lampy','cap','slab','glass','brick','stone','ward','felt','tar','kerb','red','light','led','exit'];
const box=(mat,x0,y0,z0,x1,y1,z1)=>{const t=Math.min(x1-x0,y1-y0,z1-z0);rbox(mat,SHARP.includes(mat)||grp!=='base'&&grp[0]!=='d'||t<.012?0:Math.min(.005,t*.22),x0,y0,z0,x1,y1,z1)};
const pbox=(mat,...a)=>rbox(mat,0,...a);
const cyl=(mat,r,h,x,y,z,rx=0,rz=0,r2=r,n=20)=>add(mat,new T.CylinderGeometry(r2,r,h,n),x,y,z,rx,0,rz);
const cab=(mat,r,...pts)=>add(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*7,r,6));
// upright prism from a floor polygon, for the angled alcove, its desk and shelves
const prism=(mat,pts,y0,y1)=>{const A=pts.reduce((a,p,i)=>{const q=pts[(i+1)%pts.length];return a+p[0]*q[1]-q[0]*p[1]},0);if(A>0)pts=[...pts].reverse();const xs=pts.map(p=>p[0]),zs=pts.map(p=>p[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,d=Math.max(...zs)-z0,P=[],U=[],V=[],ch=[],n=pts.length;
 const v=(x,y,z,a,b)=>{P.push(x,y,z);U.push(a,b);V.push(z*1,x*1)};
 for(const[y,up]of[[y1,1],[y0,0]]){for(let i=1;i<n-1;i++)for(const k of up?[0,i,i+1]:[0,i+1,i])v(pts[k][0],y,pts[k][1],(pts[k][0]-x0)/w,(pts[k][1]-z0)/d);ch.push([(n-2)*3,w,d])}
 for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n],L=Math.hypot(a[0]-b[0],a[1]-b[1]);for(const[p,y,u,t]of[[a,y0,0,0],[b,y0,1,0],[b,y1,1,1],[a,y0,0,0],[b,y1,1,1],[a,y1,0,1]]){v(p[0],y,p[1],u,t)}ch.push([6,L,y1-y0])}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(V),2));g.computeVertexNormals();g.userData={uv1:new Float32Array(U),ch};add(mat,g)};
const flush=()=>{const AW=4096;let x=0,y=0,rowH=0;for(const c of charts){if(HID.has(c.i))c.d=0;let W=Math.max(2,Math.ceil(c.w*c.d-1e-3)+1),Hh=Math.max(2,Math.ceil(c.h*c.d-1e-3)+1);c.r=Hh>W;if(c.r)[W,Hh]=[Hh,W];c.W=Math.min(W,AW-8);c.H=Hh}
  for(const c of[...charts].sort((a,b)=>b.H-a.H||b.W-a.W||a.i-b.i)){if(x+c.W+3>AW){x=0;y+=rowH+3;rowH=0}c.x=x;c.y=y;x+=c.W+3;rowH=Math.max(rowH,c.H)}const AH=Math.ceil((y+rowH+3)/4)*4;
  for(const c of charts){const a=c.u1.array;for(let i=c.o*2;i<(c.o+c.n)*2;i+=2){let u=Math.min(1,Math.max(0,a[i])),v=Math.min(1,Math.max(0,a[i+1]));if(c.r)[u,v]=[v,u];a[i]=(c.x+.5+u*(c.W-1))/AW;a[i+1]=(c.y+.5+v*(c.H-1))/AH}}
  for(const[k,gs]of batch){const[g,mt]=k.split('|'),n=gs.reduce((a,q)=>a+q.attributes.position.count,0),out=new T.BufferGeometry;
  for(const[a,s]of[['position',3],['normal',3],['uv',2],['uv1',2]]){const f=new Float32Array(n*s);let o=0;for(const q of gs){f.set(q.attributes[a].array,o);o+=q.attributes[a].array.length}out.setAttribute(a,new T.BufferAttribute(f,s))}
  const me=new T.Mesh(out,m[mt]);me.name=mt;if(mt==='glass')me.renderOrder=3;grpOf(g).add(me)}batch.clear();return[AW,AH]};

/* ---------- Walls, doors, windows ---------- */
const solid=[],planW=[],planGl=[],doors=[],holes=[];
const block=(x0,z0,x1,z1)=>solid.push([x0+OX,z0+OZ,x1+OX,z1+OZ]);
function wall(x0,z0,x1,z1,ops=[],y0=0,out=0,blinds=0){
  const ax=x1-x0>z1-z0,A=ax?x0:z0,B=ax?x1:z1;
  const C=.035,skin=(mat,a,b,lo,hi)=>{if(!out||b-a<.001||hi-lo<.001)return;if(a===A)a-=C;if(b===B)b+=C;if(lo<=0)lo=-.62;
    const n=ax?(out>0?z1:z0-C):(out>0?x1:x0-C);const G0=grp;grp='ext';ax?pbox(mat,a,lo,n,b,hi,n+C):pbox(mat,n,lo,a,n+C,hi,b);grp=G0};
  const seg=(mat,a,b,lo,hi,o=0)=>b-a>.001&&hi-lo>.001&&(ax?box(mat,a,lo,z0-o,b,hi,z1+o):box(mat,x0-o,lo,a,x1+o,hi,b));
  const hard=(a,b)=>{const r=ax?[a,z0,b,z1]:[x0,a,x1,b];block(...r);return r};
  let p=A;
  for(const[a,b,lo,hi,kind]of[...ops,[B,B]]){
    seg('wall',p,a,y0,H);skin('clad',p,a,y0,H);if(a-p>.001){planW.push(hard(p,a));if(y0===0)seg('skirt',p,a,0,.09,.012)}
    if(kind==='gap')seg('wall',a,b,hi,H);else if(kind){seg('wall',a,b,hi,H);skin('white',a,b,hi,H);const f=.05;
      if(kind==='win'){seg('wall',a,b,y0,lo);skin('white',a,b,y0,lo);if(y0===0)seg('skirt',a,b,0,.09,.012);planGl.push(hard(a,b));holes.push([...(ax?[a,z0,b,z1]:[x0,a,x1,b]),lo+OY,hi+OY,out]);
        seg('frame',a,b,lo,lo+f,.015);seg('frame',a,b,hi-f,hi,.015);const n=Math.max(1,Math.round((b-a)/.95));
        if(blinds){const q=a+(b-a)*.36,y=lo+(hi-lo)*.72;for(const e of[a,q,b-f])seg('frame',e,e+f,lo,hi,.015);seg('frame',a,q,y,y+f,.015);
          for(let e=q+.1;e<b-.05;e+=.1){if(rnd()<.1)continue;const nrm=(out>0?(ax?z0:x0):(ax?z1:x1))-out*.07;add('blind',new T.PlaneGeometry(.088,hi-lo+.06),ax?e:nrm,(lo+hi)/2,ax?nrm:e,0,(ax?0:PI/2)+.5+(rnd()-.5)*.35,(rnd()-.5)*.012)}
          const u=(out>0?(ax?z0:x0):(ax?z1:x1)),l=Math.min(u,u-out*.1),h=Math.max(u,u-out*.1);ax?box('skirt',a-.05,hi+.02,l,b+.05,hi+.07,h):box('skirt',l,hi+.02,a-.05,h,hi+.07,b+.05)}
        else for(let i=0;i<=n;i++){const q=a+(b-a-f)*i/n;seg('frame',q,q+f,lo,hi,.015)}
        const c=(ax?z0+z1:x0+x1)/2;ax?box('glass',a,lo,c-.004,b,hi,c+.004):box('glass',c-.004,lo,a,c+.004,hi,b);
        seg('skirt',a-.04,b+.04,lo-.035,lo,.06)}
      else{seg('frame',a-f,a,0,hi+f,.018);seg('frame',b,b+f,0,hi+f,.018);seg('frame',a,b,hi,hi+f,.018)}
    }p=b}
  grp='cap';box('cap',x0,H,z0,x1,H+.03,z1);grp='base'}
function door(x,z,base,open,o={}){const L=o.L||.8,g0=grp;grp='door'+doors.length;const g=grpOf(grp);g.position.set(x,o.y||0,z);g.rotation.y=base;
  if(o.glz){for(const[a,b,c,d]of[[.004,.012,L-.004,.26],[.004,1.95,L-.004,2.09],[.004,.98,L-.004,1.1],[.004,.26,.1,1.95],[L-.1,.26,L-.004,1.95]])rbox('door',.004,a,b,-.022,c,d,.022);pbox('glass',.1,.26,-.004,L-.1,1.95,.004);for(const e of[1,-1]){pbox('steel',.05,.05,e*.0225-.001,L-.05,.2,e*.0225+.001);cyl('steel',.011,.42,L-.05,1.24,e*.055);for(const y of[1.06,1.42])cyl('steel',.007,.04,L-.05,y,e*.037,PI/2);pbox('steel',L-.082,.99,e*.0225-.001,L-.018,1.09,e*.0225+.001)}grp=g0;doors.push({g,base,open,t:0,cx:x+Math.cos(base)*L/2,cz:z-Math.sin(base)*L/2});return}
  box('door',.004,.012,-.02,L-.008,2.036,.02);for(const s of[1,-1]){rbox('steel',.004,L-.075,.93,s*.024-.004,L-.03,1.11,s*.024+.004);cyl('steel',.009,.05,L-.052,1.04,s*.045,PI/2);rbox('steel',.007,L-.17,1.031,s*.062-.008,L-.042,1.049,s*.062+.008);cyl('dark',.008,.004,L-.052,.97,s*.029,PI/2);pbox('steel',.06,.06,s*.0205-.001,L-.06,.21,s*.0205+.001)}
  for(const y of[.25,1.05,1.8])cyl('steel',.007,.09,.0,y,o.h||.024);
  if(o.closer)rbox('dark',.006,.06,1.93,-.075,.3,1.985,-.022);if(o.sign)add(o.sign,new T.PlaneGeometry(.42,.165),.4,1.62,-.0215,0,PI);if(o.plate)rbox('steel',.002,.2,1.55,.02,.6,1.63,.0235);
  grp=g0;doors.push({g,base,open,t:0,cx:x+Math.cos(base)*L/2,cz:z-Math.sin(base)*L/2})}
const D=2.05;
const bay=(a,w=1.25)=>[a,a+w,1.1,2.28,'win'];
wall(0,-W,10,0,[bay(.98),bay(3.28),bay(5.58),bay(7.9)],0,-1,1); // printer wall
wall(-2.24,6,11.38,6.12,[bay(1.9),bay(3.95),bay(6),bay(8.05)],0,1,1);wall(11.38,6,12.62,6.12,[[11.6,12.4,0,D,'door']]);wall(12.62,6,13.14,6.12,[],0,1); // workbench wall
wall(-W,-W,0,1.88,[],0,-1);wall(-W,1.88,0,6,[[4.9,5.7,0,D,'door']]); // far wall, office door on the left
wall(-2.24,1.88,-W,2,[bay(-1.6)],0,-1,1);wall(-2.24,2,-2.12,6,[],0,-1); // office
wall(10,-3.06,10.12,-W,[],0,-1);wall(10,-W,10.12,1.06,[[.16,.96,0,D,'door']]);wall(10.12,-3.06,15.12,-2.94,[],0,-1);wall(15.12,-3.06,15.24,1.18,[],0,1); // darkroom
wall(13.02,1.18,13.14,6,[],0,1);wall(10,1.06,13.14,1.18);wall(13.14,1.06,15.12,1.18,[],0,1);
wall(10,1.18,11.02,1.9);wall(10.9,1.9,11.02,3.9);wall(10,3.9,11.02,4.3); // alcove: half a hexagon in plan
for(const q of[[[10,1.9],[10.9,1.9],[10.9,2.4],[10.87,2.4]],[[10,3.9],[10.9,3.9],[10.9,3.4],[10.87,3.4]],[[10.87,2.4],[10.9,2.4],[10.9,3.4],[10.87,3.4]]]){prism('wall',q,0,H);grp='cap';prism('cap',q,H,H+.03);grp='base'}wall(10,1.9,10.1,3.9,[[1.9,3.9,0,2.2,'gap']]);
wall(11.02,4.18,13.02,4.3,[[11.6,12.4,0,D,'door']]); // storage
SH=1;wall(11.38,6.12,11.5,RZ+.12);wall(12.5,6.12,12.62,9.4,[[6.6,8.4,.48,1.98,'win']],0,1);wall(12.5,9.4,12.62,RZ+.12);SH=0; // corridor, inside the building; window on the right going up
at(0,0,-RISE);wall(10.78,RZ,11.38,RZ+.12);wall(12.62,RZ,13.1,RZ+.12);wall(10.78,RZ+.12,10.9,16.4,[[14.5,16.2,0,2.1,'door']]);wall(6.9,14.28,10.78,14.4);wall(6.9,16.3,10.78,16.42);wall(6.78,14.28,6.9,16.42);wall(10.78,16.4,13.1,16.52); // foot of the ramp
wall(13.1,13.2,13.22,17.4,[[14.5,16.2,0,2.1,'door']]);wall(13.22,13.2,18.2,13.32);wall(18.2,13.2,18.32,17.4,[[14.2,15.7,0,2.1,'door']]);wall(13.1,17.4,18.32,17.52,[[14.9,16.6,0,2.1,'door']]); // entrance hall: ramp to the left, other offices to the right
wall(18.32,13.98,23.5,14.1);wall(18.32,15.8,23.5,15.9);wall(23.5,13.98,23.62,15.9);at(); // passage to the other offices
{const g={glz:1,y:-RISE,L:.848},h={glz:1,y:-RISE,L:.748};door(14.9,17.46,0,1.5,g);door(16.6,17.46,PI,-1.5,g);door(10.84,14.5,-PI/2,-1.5,g);door(10.84,16.2,PI/2,1.5,g);door(13.16,14.5,-PI/2,1.5,g);door(13.16,16.2,PI/2,-1.5,g);door(18.26,14.2,-PI/2,1.5,h);door(18.26,15.7,PI/2,-1.5,h)}
door(12.4,6.06,PI,-1.62,{sign:'sgn'}); door(11.6,4.24,0,1.6); door(10.06,.96,PI/2,-1.5); door(-.06,5.7,PI/2,1.5,{h:.024});


/* ---------- Floors, slab, ceilings ---------- */
const quad=(mat,p,uv)=>{const g=new T.BufferGeometry,i=[0,1,2,0,2,3];g.setAttribute('position',new T.BufferAttribute(new Float32Array(i.flatMap(k=>p[k])),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(i.flatMap(k=>uv[k])),2));g.computeVertexNormals();const E=(a,b)=>Math.hypot(...[0,1,2].map(k=>p[a][k]-p[b][k]));g.userData={uv1:new Float32Array(i.flatMap(k=>[[0,0],[1,0],[1,1],[0,1]][k])),ch:[[6,E(0,1),E(1,2)]]};add(mat,g)};
const rug=(x0,z0,x1,z1)=>{const p=[[x0,z1],[x1,z1],[x1,z0],[x0,z0]];quad('carpet',p.map(([x,z])=>[x,floorY(z),z]),p.map(([x,z])=>[x*.8,-z*.8]))};
const FOOT=[[-2.24,1.88,0,6.12],[0,-W,13.14,6.12],[10,-3.06,15.24,-W],[13.14,-W,15.24,1.18]],RAMP=[11.38,6.12,12.62,RZ+.12];
for(const q of FOOT){rug(...q);box('slab',q[0],-.2,q[1],q[2],-.02,q[3])}rug(...RAMP);rug(10.84,RZ+.12,13.16,16.52);at(0,0,-RISE);box('slab',6.78,-.16,14.28,10.78,-.03,16.42);for(const[a,b,c,d]of[[6.78,14.28,10.84,16.42],[13.16,13.2,18.26,17.52],[18.26,13.98,23.62,15.9]])quad('lino',[[a,0,d],[c,0,d],[c,0,b],[a,0,b]],[[0,0],[1,0],[1,1],[0,1]]);box('slab',10.78,-.16,RZ,13.16,-.03,16.52);box('slab',13.1,-.16,13.2,18.32,-.03,17.52);box('slab',18.32,-.16,13.98,23.62,-.03,15.9);at();SH=1;box('slab',RAMP[0],-.16,RAMP[1],RAMP[2],-.03,RAMP[3]);SH=0;
grp='ceil';for(const q of FOOT)quad('ceil',[[q[0],H,q[1]],[q[2],H,q[1]],[q[2],H,q[3]],[q[0],H,q[3]]],[[0,0],[1,0],[1,1],[0,1]]);SH=1;quad('ceil',[[RAMP[0],H,RAMP[1]],[RAMP[2],H,RAMP[1]],[RAMP[2],H,RAMP[3]],[RAMP[0],H,RAMP[3]]],[[0,0],[1,0],[1,1],[0,1]]);SH=0;
at(0,0,-RISE);for(const[a,b,c,d]of[[6.78,14.28,10.78,16.42],[10.78,RZ+.12,13.16,16.52],[13.16,13.2,18.26,17.52],[18.26,13.98,23.62,15.9]])quad('ceil',[[a,H,b],[c,H,b],[c,H,d],[a,H,d]],[[0,0],[1,0],[1,1],[0,1]]);at();
// surface-mounted fluorescent battens with yellowed diffusers; one has failed
const panel=(x,z,w=1.5,d=.19,off,lit='lamp')=>{const L=w>d;box('skirt',x-w/2-.02,H-.045,z-d/2-.012,x+w/2+.02,H,z+d/2+.012);box(off?'lampoff':lit,x-w/2,H-.095,z-d/2,x+w/2,H-.045,z+d/2);for(const s of[1,-1])L?box('skirt',x+s*w/2-.012,H-.1,z-d/2-.006,x+s*w/2+.012,H-.04,z+d/2+.006):box('skirt',x-w/2-.006,H-.1,z+s*d/2-.012,x+w/2+.006,H-.04,z+s*d/2+.012)};
for(const x of[1.8,5,8.2])for(const z of[1.8,4.2])panel(x,z,1.5,.19,z===4.2&&x===5||z===1.8&&x===8.2);panel(11.7,-.95,1.5,.19,0,'lampy');panel(13.7,-.95,1.5,.19,0,'lampy');at(0,0,-RISE);panel(12,15.4,1.2,.19);panel(14.6,15.3,.19,1.5);panel(16.9,15.3,.19,1.5);panel(20,14.95,1.2,.19);panel(9.2,15.35,1.2,.19);panel(22.4,14.95,1.2,.19,1);at();panel(11.6,5.15,1.2,.19);panel(12.02,2.7,.19,1.2);panel(-1.1,4,.19,1.2);SH=1;for(const z of[7.4,10,12.6])panel(12,z,.17,1.2,z===10);SH=0;
DEN=16;grp='roof';const roof=(x0,z0,x1,z1,h=0)=>{const o=.14,y=H+.02+h;box('white',x0-o,y,z0-o,x1+o,y+.2,z1+o);box('felt',x0-o-.02,y+.2,z0-o-.02,x1+o+.02,y+.25,z1+o+.02)};
FOOT.forEach((q,i)=>roof(...q,i*.004));roof(10,6.12,12.68,13.2,-.006); // upper part over the corridor
box('timber',6.58,1.92,12.88,20.2,2.24,17.8);box('felt',6.56,2.24,12.86,20.22,2.3,17.82); // front block
at(3.75,1.5);box('white',10.6,-RISE+2.42,16.02,13.4,-RISE+2.6,17.1);box('felt',10.58,-RISE+2.6,16.0,13.42,-RISE+2.64,17.12);for(const x of[10.7,13.22])box('timber',x,GL-.1,16.95,x+.08,-RISE+2.42,17.03);at(); // canopy
DEN=62;grp='base';


/* ---------- Furniture ---------- */
const item=(x0,z0,x1,z1)=>block(x0,z0,x1,z1);

const ix3=g=>g.index.count,sheets0=(x,z)=>{for(let i=0;i<14;i++)rbox('paper',0,x-.15,.9+i*.004,z-.21,x+.15,.904+i*.004,z+.21,0,(rnd()-.5)*.05)};
// cupboard units with a worktop along the left-hand side, sink halfway, pen pots, trimmer, lamps, CRT television at the far end
const T0=.86,T1=.9,run=(ax,a0,a1,b0,b1,sinks,front,top='plastic',dr='pale')=>{ // ax: bench runs along x; a = along, b = across; front = room side of b
  const B=(mt,r,a,y,b,a2,y2,b2)=>ax?rbox(mt,r,a,y,b,a2,y2,b2):rbox(mt,r,b,y,a,b2,y2,a2),Lo=b0+.09,Hi=b1-.09;item(...(ax?[a0,b0,a1,b1]:[b0,a0,b1,a1]));
  B(top,.004,a0,T0,b0,a1,T1,Lo);B(top,.004,a0,T0,Hi,a1,T1,b1);let p=a0;
  for(const[c,w]of[...sinks,[a1,0]]){const l=w?c-w/2:a1;if(l-p>.01)B(top,0,p,T0,Lo,l,T1,Hi);if(!w)break;const u=c+w/2;
   B('steel',0,l,.66,Lo,u,.668,Hi);B('steel',0,l,.66,Lo,l+.008,T1+.004,Hi);B('steel',0,u-.008,.66,Lo,u,T1+.004,Hi);B('steel',0,l,.66,Lo,u,T1+.004,Lo+.008);B('steel',0,l,.66,Hi-.008,u,T1+.004,Hi);
   const bk=front>0?b0:b1,t=(o)=>ax?[c+o,bk+front*.05]:[bk+front*.05,c+o],dz=q=>ax?[0,q]:[q,0];{const[x,z]=t(0),[dx,dd]=dz(front*.17);cab('steel',.011,[x,T1,z],[x,T1+.2,z],[x+dx*.35,T1+.29,z+dd*.35],[x+dx*.85,T1+.26,z+dd*.85],[x+dx,T1+.17,z+dd])}
   for(const o of[-.09,.09]){const[x,z]=t(o);cyl('steel',.012,.07,x,T1+.035,z);cyl('steel',.028,.014,x,T1+.075,z,0,0,.028,8)}const[x,z]=ax?[c,(b0+b1)/2]:[(b0+b1)/2,c];cyl('black',.028,.004,x,.67,z);cab('chalk',.02,[x,.66,z],[x,.5,z],[x+.05,.42,z],[x+.05,.3,z]);p=u}
  const f=front>0?b1:b0,n=Math.round((a1-a0)/.62);for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n;B(dr,.004,a+.004,.1,Math.min(f-front*.035,f-front*.053),b-.004,.85,Math.max(f-front*.035,f-front*.053));B('steel',.004,(a+b)/2-.05,.77,Math.min(f-front*.035,f-front*.018),(a+b)/2+.05,.785,Math.max(f-front*.035,f-front*.018))}B('dark',0,a0,0,Math.min(f-front*.08,f-front*.1),a1,.1,Math.max(f-front*.08,f-front*.1))};
at();run(true,1.7,8.95,5.2,6,[[5.25,.62]],-1,'plastic','oak');box('chalk',1.7,.9,5.985,8.95,1.0,6);
at(0,1);
{const X=.7;box('matg',X+1.45,.9,4.34,X+2.35,.905,4.84);add('art1',new T.PlaneGeometry(.5,.36),X+1.85,.9075,4.6,-PI/2,0,.12);
 box('plastic',3.2,.9,4.35,4.5,.925,4.78);cyl('steel',.012,1.3,3.85,.99,4.42,0,PI/2);box('navy',3.18,.9,4.36,3.24,1.02,4.48);box('navy',4.46,.9,4.36,4.52,1.02,4.48);box('org',3.65,.94,4.36,3.77,1.05,4.48);
 for(let i=0;i<4;i++)cyl(['chalk','navy','org','pale'][i],.04,.12,7.5+i*.12,.96,4.86);for(let i=0;i<9;i++)cyl(['org','navy','black'][i%3],.004,.2,7.47+rnd()*.05,1.03,4.84+rnd()*.05,.1*rnd(),.2*(rnd()-.5));sheets0(7.68,4.5);
 for(const x of[3.0,7.38]){cyl('dark',.075,.02,x,.91,4.84);cyl('steel',.008,.42,x,1.11,4.78,-.28);cyl('steel',.008,.36,x,1.39,4.68,1.0);cyl('olive',.075,.11,x,1.43,4.51,-.35,0,.03);cyl('chalk',.028,.05,x,1.38,4.5,-.35)}
 cyl('plastic',.03,.17,4.8,.985,4.9);cyl('dark',.012,.03,4.8,1.085,4.9);cyl('olive',.045,.06,5.66,.93,4.86);
 for(const x of[2.7,4.0,6.7]){const q=3.82;cyl('oak',.17,.04,x,.66,q);for(let i=0;i<4;i++)cyl('steel',.011,.66,x+.12*Math.cos(i*PI/2+.8),.33,q+.12*Math.sin(i*PI/2+.8));cyl('steel',.125,.012,x,.24,q);item(x-.15,q-.15,x+.15,q+.15)}
 // CRT: deep moulded case, curved glass, VHS recorder under it
 const c=2.06,z=4.36;rbox('dark',.006,c-.22,.9,z+.03,c+.22,.985,z+.36);pbox('black',c-.12,.93,z+.0285,c+.06,.955,z+.03);pbox('led',c+.1,.94,z+.0283,c+.13,.95,z+.03);
 rbox('body',.014,c-.29,.985,z,c+.29,1.46,z+.12);rbox('body',.03,c-.25,1.0,z+.11,c+.25,1.42,z+.36);rbox('dark',.03,c-.17,1.03,z+.35,c+.17,1.34,z+.5);
 rbox('black',.004,c-.255,1.055,z-.004,c+.255,1.44,z+.004);const g=new T.SphereGeometry(1,28,18,0,PI*2,0,PI/2);{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),m1=Math.max(Math.abs(X),Math.abs(Z),1e-4),h=Math.hypot(X,Z)/m1,k=1+(h-1)*.86;p.setXYZ(i,X*k*.235,Z*k*.175,-Math.pow(Y,.8)*.03)}g.computeVertexNormals();const ix=g.index.array;let nz=0;for(let i=0;i<n.count;i++)nz+=n.getZ(i);if(nz>0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}}
 g.userData={ch:[[ix3(g),.5,.4]]};add('crt',g,c,1.2475,z-.002);for(let i=0;i<5;i++)pbox('dark',c+.08+i*.03,1.008,z-.002,c+.1+i*.03,1.022,z);cyl('dark',.012,.01,c-.2,1.016,z-.003,PI/2);
 cab('black',.0025,[c-.02,1.46,z+.2],[c-.12,1.66,z+.2],[c-.24,1.86,z+.19]);cab('black',.0025,[c+.02,1.46,z+.2],[c+.13,1.64,z+.2],[c+.27,1.82,z+.21])}
at();
// the large format printer, right-hand side
[6.35].forEach((x,k)=>{const w=1.62,X=x+w;item(x,.12,X,.86,.5);
 for(const q of[x+.12,X-.2]){box('dark',q,.09,.4,q+.08,.72,.5);box('dark',q,.06,.14,q+.08,.12,.84);for(const z of[.18,.8])cyl('black',.035,.04,q+.04,.035,z,0,PI/2)}
 box('dark',x+.15,.3,.43,X-.15,.35,.47);
 box('body',x,.7,.18,X,1.0,.74);box('pale',x+.24,1.0,.2,X-.1,1.12,.68);add('body',new T.CylinderGeometry(.1,.1,w-.34,18,1,false,0,PI/2),x+.07+w/2,1.0,.66,0,0,PI/2);
 box('black',x+.26,.86,.742,X-.12,.9,.746);
 box('dark',x-.01,.74,.2,x+.2,1.1,.76);box('screen',x+.03,1.1,.5,x+.17,1.112,.7);
 ['#0af','#f0a','#fd0','#111'].forEach((c,i)=>{box('ink'+i,x+.02+i*.045,.8,.76,x+.055+i*.045,.94,.766)});
 cyl('paper',.075,1.22,x+.9,.62,.32,0,PI/2);cyl('dark',.02,1.36,x+.9,.62,.32,0,PI/2);
 const pw=1.14,pts=[[.87,.752],[.84,.83],[.7,.875],[.5,.88],[.33,.86],[.24,.79]],p0=x+.9-pw/2; let l=0;const Lt=.75;
 for(let i=0;i<5;i++){const[a,b]=pts[i],[c,d]=pts[i+1],s=Math.hypot(a-c,b-d),v0=1-l/Lt,v1=1-(l+s)/Lt;l+=s;quad('art'+k,[[p0,c,d],[p0+pw,c,d],[p0+pw,a,b],[p0,a,b]],[[0,v1],[1,v1],[1,v0],[0,v0]])}
 quad('dark',[[p0-.05,.2,.5],[p0+pw+.05,.2,.5],[p0+pw+.05,.2,.92],[p0-.05,.2,.92]].reverse(),[[0,0],[1,0],[1,1],[0,1]]);box('steel',p0-.05,.2,.91,p0+pw+.05,.22,.93)});

// storage racks
at(2.9,1.18);
const rack=(x0,z0,x1,z1)=>{item(x0,z0,x1,z1,.5);for(const y of[.12,.62,1.12,1.62,2.1])box('ply',x0,y,z0,x1,y+.025,z1);
 for(const x of[x0,x1-.03])for(const z of[z0,(z0+z1)/2,z1-.03])box('steel',x,0,z,x+.03,2.14,z+.03);
 for(const y of[.145,.645,1.145,1.645])for(let z=z0+.08;z<z1-.4;){const l=.24+rnd()*.24,t=rnd();if(t<.55)rbox('card',.006,x0+.05,y,z,x1-.05,y+.2+rnd()*.18,z+l);else if(t<.75)box('olive',x0+.05,y,z,x1-.05,y+.28,z+l);else for(let i=0;i<3;i++)cyl('paper',.05,x1-x0-.05,(x0+x1)/2,y+.05+(i>1?.088:0),z+.06+(i%2)*.1+(i>1?.05:0),0,PI/2);z+=l+.05}};
rack(8.13,.03,8.53,2.1);rack(9.71,.03,10.11,2.95);
for(let i=0;i<5;i++)cyl(i%2?'paper':'card',.06,1.3+i*.08,8.8+i*.15,.65+i*.04,.14,-.04);block(8.6,0,9.6,.25);
at();


/* ---------- Workstations: aluminium tower, wide LCD, full keyboard, mouse, cables ---------- */
// s = which way the screen faces along x; tz = where the tower stands; k = which screen image
const station=(x,z,s,tz,k)=>{const b=(mt,r,a,y0,z0,c,y1,z1)=>rbox(mt,r,Math.min(x+s*a,x+s*c),y0,z0,Math.max(x+s*a,x+s*c),y1,z1),X=a=>x+s*a,D=.75;
 // display
 b('alu',.003,-.1,D,z-.12,.1,D+.007,z+.12);b('alu',.003,-.05,D+.006,z-.05,-.036,D+.21,z+.05);b('alu',.006,-.036,D+.095,z-.278,-.002,D+.468,z+.278);b('black',0,-.002,D+.112,z-.262,-.0014,D+.451,z+.262);
 add('scr'+k,new T.PlaneGeometry(.512,.32),X(-.0008),D+.2815,z,0,s*PI/2);b('led',0,-.002,D+.102,z+.236,-.0012,D+.105,z+.242);
 // keyboard: six rows of separate keys
 b('plastic',.005,.24,D,z-.228,.392,D+.014,z+.228);for(let r=0;r<6;r++){const a=.253+r*.0222+(r?.004:0);if(r===5){for(const[q,w]of[[-.216,.03],[-.184,.024],[-.158,.028],[-.128,.13],[.004,.028],[.034,.024],[.06,.03]])pbox('key',Math.min(X(a),X(a+.0185)),D+.014,z-s*-1*0+q,Math.max(X(a),X(a+.0185)),D+.022,z+q+w)}
  else for(let c=0;c<20;c++){if(c===14||c===17&&0)continue;const q=-.216+c*.0216;pbox('key',Math.min(X(a),X(a+.0185)),D+.014,z+q,Math.max(X(a),X(a+.0185)),D+(r?.022:.02),z+q+.0188)}}
 // mouse on a worn mat, cables
 b('navy',.001,.21,D,z-s*.41-.1,.42,D+.003,z-s*.41+.1);const mo=new T.SphereGeometry(.031,18,12);mo.scale(1.75,.62,1);add('plastic',mo,X(.31),D+.014,z-s*.41);
 cab('plastic',.0022,[X(.258),D+.012,z-s*.41],[X(.2),D+.005,z-s*.4],[X(.1),D+.004,z-s*.33],[X(-.02),D+.004,z-s*.3],[X(-.12),D+.005,z-s*.2]);cab('plastic',.0025,[X(.24),D+.007,z+.05],[X(.18),D+.004,z+.1],[X(.02),D+.004,z+.17],[X(-.12),D+.004,z+.15]);
 cab('chalk',.004,[X(-.05),D+.13,z],[X(-.1),D+.05,z+.03],[X(-.13),D-.1,z+.08],[X(-.14),.4,tz-.02],[X(-.09),.3,tz]);
 // tower
 b('alu',.012,-.06,.02,tz-.1,.4,.52,tz+.1);b('dark',0,.4,.05,tz-.088,.4012,.505,tz+.088);b('alu',.004,.4,.365,tz-.088,.408,.505,tz+.088);for(let i=0;i<17;i++)b('alu',.0015,.4,.056+i*.018,tz-.086,.4075,.0655+i*.018,tz+.086);
 b('black',0,.408,.468,tz-.066,.4085,.4745,tz+.066);b('alu',.001,.408,.45,tz-.068,.4092,.4655,tz+.068);cyl('steel',.0085,.004,X(.409),.405,tz-.055,0,PI/2);b('led',0,.408,.424,tz-.057,.4086,.4265,tz-.053);for(const q of[.02,.038,.056])b('black',0,.408,.4,tz+q-.006,.4086,.41,tz+q+.006);
 for(const a of[-.03,.34])for(const q of[-.07,.07])b('black',.002,a,0,tz+q-.015,a+.03,.02,tz+q+.015)};
const chair=(x,z,s)=>{for(let i=0;i<5;i++){const a=i*1.2566+.3,c=Math.cos(a),e=Math.sin(a);rbox('dark',.008,x+c*.15-.15,.075,z+e*.15-.022,x+c*.15+.15,.105,z+e*.15+.022,0,-a);cyl('black',.028,.04,x+c*.28,.028,z+e*.28,PI/2,0);cyl('black',.012,.05,x+c*.28,.07,z+e*.28)}
 cyl('dark',.03,.2,x,.17,z);cyl('steel',.017,.24,x,.33,z);rbox('dark',.01,x-.12,.41,z-.12,x+.12,.44,z+.12);rbox('fabric',.032,x-.235,.435,z-.235,x+.235,.515,z+.235);const q=x+s*.235;rbox('dark',.006,q-.012,.42,z-.03,q+.012,.7,z+.03);rbox('fabric',.026,q-.045+s*.012,.62,z-.205,q+.02+s*.012,.98,z+.205,0,0,-s*.12);item(x-.2,z-.2,x+.2,z+.2)};
const files=(x0,z0,z1,s,n=4)=>{const x1=x0+.62,h=.06+n*.31;box('olive',x0,0,z0,x1,h,z1);const f=s>0?x1:x0;for(let i=0;i<n;i++){const y=.05+i*.31;rbox('olive',.005,Math.min(f,f+s*.016),y,z0+.012,Math.max(f,f+s*.016),y+.298,z1-.012);rbox('steel',.004,Math.min(f+s*.016,f+s*.036),y+.16,(z0+z1)/2-.055,Math.max(f+s*.016,f+s*.036),y+.178,(z0+z1)/2+.055);rbox('chalk',0,Math.min(f+s*.016,f+s*.018),y+.21,(z0+z1)/2-.035,Math.max(f+s*.016,f+s*.018),y+.24,(z0+z1)/2+.035)}item(x0,z0,x1,z1)};
const mug=(x,y,z,c='mug')=>{add(c,new T.CylinderGeometry(.04,.036,.09,22,1,true),x,y+.045,z);cyl(c,.036,.004,x,y+.002,z);cyl('dark',.0375,.002,x,y+.07,z);cab(c,.005,[x+.037,y+.072,z],[x+.062,y+.066,z],[x+.066,y+.038,z],[x+.036,y+.02,z])};
const sheets=(x,y,z,n,w=.21,h=.297)=>{for(let i=0;i<n;i++)rbox(i%4===3?'chalk':'paper',0,x-w/2,y+i*.0022,z-h/2,x+w/2,y+i*.0022+.002,z+h/2,0,(rnd()-.5)*.22)};
const board=(ax,a0,a1,y0,y1,n,dir,seed)=>{const f=.022,B=(mt,r,a,y,q,b,Y,t)=>ax?rbox(mt,r,a,y,Math.min(n,n+dir*t),b,Y,Math.max(n,n+dir*t)):rbox(mt,r,Math.min(n,n+dir*t),y,a,Math.max(n,n+dir*t),Y,b);
 B('cork',0,a0,y0,0,a1,y1,.012);for(const[a,y,b,Y]of[[a0,y0-f,a1,y0],[a0,y1,a1,y1+f],[a0-f,y0-f,a0,y1+f],[a1,y0-f,a1+f,y1+f]])B('oak',.003,a,y,0,b,Y,.02);
 for(let i=0;i<seed;i++){const t=['memo','memo','ph0','ph2','memo','art1','ph3','memo'][i%8],w=t==='memo'?.15:t[0]==='p'?.13:.2,h=t==='memo'?.21:t[0]==='p'?.165:.2,c=Math.ceil(seed/2),a=a0+(a1-a0)*((i%c)+.5)/c+(rnd()-.5)*.03,y=y0+(y1-y0)*(i<c?.73:.27)+(rnd()-.5)*.03,d=n+dir*(.0145+i*.0004);add(t,new T.PlaneGeometry(w,h),ax?a:d,y,ax?d:a,0,ax?(dir>0?0:PI):dir*PI/2,(rnd()-.5)*.1)}};
at();
// dad's office
item(-.82,2.05,-.14,4.25);rbox('oak',.004,-.82,.715,2.05,-.13,.75,4.25);for(const z of[2.09,4.17])box('oak',-.79,0,z,-.14,.715,z+.03);box('oak',-.2,.3,2.1,-.18,.715,4.2);
station(-.3,3.15,-1,3.92,0);sheets(-.58,.75,3.75,7);sheets(-.5,.75,2.3,16);mug(-.62,.75,2.72);
rbox('plastic',.012,-.42,.75,3.98,-.22,.8,4.16);rbox('plastic',.014,-.43,.8,3.985,-.375,.835,4.155);rbox('plastic',.01,-.31,.8,4.04,-.23,.803,4.12);cab('plastic',.004,[-.4,.8,3.98],[-.44,.76,3.93],[-.36,.756,3.9],[-.27,.77,3.97]); // telephone
board(false,2.35,3.95,1.42,2.02,-.12,-1,10);chair(-1.15,3.15,-1);
item(-2.12,2.7,-1.82,4.5);for(const y of[0,.42,.84,1.26,1.68])box('oak',-2.11,y,2.7,-1.82,y+.025,4.5);for(const z of[2.7,3.59,4.475])box('oak',-2.11,0,z,-1.82,1.7,z+.025);box('oak',-2.118,0,2.7,-2.108,1.7,4.5);
const spines=['navy','org','paper','dark','card','olive','exred','matg','plastic','body'];
for(const y of[.025,.445,.865,1.285])for(const o of[2.74,3.63])for(let z=o,e=o+.45+rnd()*.32;z<e;){const w=.016+rnd()*.034,h=.21+rnd()*.12,d=rnd()*.04;rbox(spines[Math.floor(rnd()*10)],w>.02?.002:0,-2.08,y,z,-1.87+d,y+h,z+w);if(w>.036)pbox('paper',-1.87+d,y+h*.6,z+.006,-1.8695+d,y+h*.82,z+w-.006);z+=w+.001}
for(let i=0;i<3;i++)rbox('card',.004,-2.07+i*.02,1.705+i*.105,2.85,-1.8,1.805+i*.105,3.3-i*.02);files(-2.12,4.62,5.08,1,2);mug(-1.9,.68,4.8,'chalk');
// alcove: desk built into the half hexagon, shelving above
block(10.04,1.9,10.9,3.9);const hexa=(a,b)=>{const k=.5/.87;return[[10+a,1.9+a*k+.004],[10+b,1.9+b*k+.004],[10+b,3.9-b*k-.004],[10+a,3.9-a*k-.004]]};
prism('oak',hexa(.03,.868),.715,.75);prism('oak',hexa(.03,.05),.64,.715);
station(10.66,2.92,-1,2.52,1);sheets(10.24,.75,2.29,9,.18,.25);mug(10.2,.75,3.62,'chalk');sheets(10.42,.75,3.44,5,.16,.21);chair(9.82,2.95,-1);
for(let i=0;i<14;i++)cyl(i%3?'steel':'chalk',.06,.0016,10.72,.753+i*.0026,3.36,0,0,.06,24);
for(const y of[1.36,1.7,2.02]){prism('oak',hexa(.56,.868),y,y+.022);for(const z of[2.62,3.18])box('steel',10.85,y-.12,z,10.868,y,z+.018)}
for(const y of[1.382,1.722])for(let z=2.32;z<3.44;){const w=.02+rnd()*.045,h=.2+rnd()*.09;rbox(spines[Math.floor(rnd()*10)],.002,10.635,y,z,10.82,y+h,z+w);z+=w+.001+(rnd()>.88?.09:0)}
for(let i=0;i<3;i++)rbox('card',.004,10.6,2.043,2.4+i*.34,10.84,2.15,2.7+i*.34);
for(const[a,b,c,d]of[[9.99,1.3,1.02,1.1],[-.002,1.3,4.72,4.8]])box('chalk',a,b,c,a+.012,b+.085,d);box('chalk',12.5,1.3,5.985,12.58,1.385,6);cyl('dark',.13,.3,9.74,.15,4.12,0,0,.15,24);block(9.62,4.0,9.86,4.24); // waste bin
// filing cabinets, kettle, clock, noticeboard
files(9.37,1.2,1.66,-1);files(0,3.62,4.08,1);files(0,4.1,4.56,1);sheets(.3,1.3,3.85,22);for(let i=0;i<2;i++)rbox('card',.004,.08,1.3+i*.13,4.15,.5,1.43+i*.13,4.5);
cyl('steel',.075,.17,9.62,1.385,1.35,0,0,.06,28);cyl('dark',.05,.02,9.62,1.48,1.35);cab('dark',.009,[9.62,1.36,1.435],[9.62,1.42,1.475],[9.62,1.49,1.44],[9.62,1.51,1.38]);cab('steel',.012,[9.62,1.36,1.28],[9.62,1.42,1.24],[9.62,1.46,1.23]);mug(9.55,1.3,1.55);mug(9.7,1.3,1.58,'chalk');
cyl('dark',.155,.04,.02,2.2,4.3,0,PI/2,.155,36);add('clock',new T.CircleGeometry(.142,36),.0415,2.2,4.3,0,PI/2);
board(true,10.2,10.9,1.2,1.85,4.3,1,8);
// entrance hall and the passage to the other offices
at(0,0,-RISE);board(true,13.75,15.1,1.35,1.95,13.32,1,10);box('dark',15.86,1.52,13.32,17.84,1.98,13.335);add('sgh',new T.PlaneGeometry(1.94,.43),16.85,1.75,13.337);
for(let i=0;i<4;i++){const x=15.0+i*.62,z=13.72;rbox('fabric',.025,x-.25,.42,z-.24,x+.25,.48,z+.24);rbox('fabric',.022,x-.25,.55,z-.29,x+.25,.86,z-.245,-.1);for(const e of[-.24,.24]){cab('steel',.012,[x+e,.01,z+.24],[x+e,.42,z+.22]);cab('steel',.012,[x+e,.01,z-.3],[x+e,.45,z-.26],[x+e,.84,z-.31])}}item(14.72,13.4,17.15,13.98);
box('dark',14.95,0,16.15,16.55,.012,17.35);rbox('oak',.006,17.3,.42,16.5,18.1,.45,17.3);for(const[a,b]of[[17.33,16.53],[18.03,16.53],[17.33,17.23],[18.03,17.23]])box('oak',a,0,b,a+.04,.42,b+.04);sheets(17.55,.45,16.8,6);sheets(17.85,.45,17.05,4,.15,.21);item(17.3,16.5,18.1,17.3);
for(let i=0;i<12;i++)rbox('skirt',.012,18.125,.2,16.0-2.65+i*.066,18.18,.74,16.0-2.588+i*.066);cyl('exred',.075,.44,13.33,.46,16.7,0,0,.075,28);cyl('black',.02,.09,13.33,.73,16.7);box('exred',13.22,1.1,16.6,13.226,1.35,16.8);
box('exit',15.55,2.18,17.385,15.95,2.34,17.4);pbox('chalk',15.63,2.235,17.383,15.87,2.285,17.385);
for(const[x,z,d]of[[7.35,14.4,1],[9.1,14.4,1],[8.2,16.3,-1],[19.0,14.1,1],[21.5,14.1,1],[20.1,15.8,-1],[22.3,15.8,-1]]){const B=(mt,a,y,p,b,Y,q)=>box(mt,a,y,Math.min(z+d*p,z+d*q),b,Y,Math.max(z+d*p,z+d*q));B('door',x,.01,0,x+.8,2.04,.016);for(const[a,y,b,Y]of[[x-.06,0,x,2.1],[x+.8,0,x+.86,2.1],[x-.06,2.04,x+.86,2.1]])B('frame',a,y,0,b,Y,.03);B('steel',x+.68,.95,.016,x+.73,1.12,.022);B('steel',x+.58,1.03,.03,x+.72,1.05,.045);B('chalk',x+.25,1.55,.016,x+.55,1.62,.02)}
rbox('door',.0,6.9,.01,14.95,6.916,2.04,15.75);for(const[a,y,b,Y]of[[14.89,0,14.95,2.1],[15.75,0,15.81,2.1],[14.89,2.04,15.81,2.1]])box('frame',6.9,y,a,6.93,Y,b);rbox('door',.0,23.484,.01,14.55,23.5,2.04,15.35);for(const[a,y,b,Y]of[[14.49,0,14.55,2.1],[15.35,0,15.41,2.1],[14.49,2.04,15.41,2.1]])box('frame',23.47,y,a,23.5,Y,b);at();
// steel panel radiators and pipes, trunking, sockets, extinguisher, exit sign
for(let i=0;i<14;i++)rbox('skirt',.012,.02,.2,2.4+i*.071,.075,.74,2.468+i*.071);block(0,2.4,.08,3.4);for(let i=0;i<11;i++)rbox('skirt',.012,-1.75+i*.071,.2,5.925,-1.682+i*.071,.74,5.98);block(-1.75,5.92,-.95,6);
cab('skirt',.009,[.045,.24,3.4],[.045,.24,3.46],[.045,.12,3.48],[.045,.0,3.48]);cab('skirt',.009,[.045,.24,2.4],[.045,.24,2.34],[.045,.12,2.32],[.045,0,2.32]);
box('skirt',1.6,1.0,5.965,9.95,1.05,6);for(const x of[2.4,3.7,5.5,7.8]){box('chalk',x,.98,5.955,x+.15,1.07,5.97);for(const q of[.04,.11])for(const[a,b]of[[0,.012],[-.012,-.008],[.012,-.008]])pbox('black',x+q+a-.003,1.02+b,5.9545,x+q+a+.003,1.028+b,5.9552)}box('skirt',.02,1.0,0,9.95,1.05,.03);cab('skirt',.012,[9.96,H,4.28],[9.96,2,4.28],[9.96,1.2,4.28]);
cyl('exred',.075,.44,12.88,.46,4.46,0,0,.075,28);add('exred',new T.SphereGeometry(.075,20,8,0,PI*2,0,PI/2),12.88,.68,4.46);cyl('black',.02,.05,12.88,.77,4.46);rbox('black',.004,12.8,.79,4.45,12.9,.81,4.47);cab('black',.009,[12.88,.77,4.48],[12.82,.72,4.53],[12.81,.55,4.54],[12.815,.42,4.54]);box('exred',12.79,1.1,4.3,12.97,1.35,4.305);
box('exit',11.8,2.16,5.985,12.2,2.32,6);pbox('chalk',11.88,2.215,5.984,12.12,2.265,5.985);

at();
// darkroom: sinks and workbenches round the edges, trays, enlarger, big flat screen on a trolley in the middle
{
 run(true,10.13,15.11,-2.94,-2.34,[[11.0,.6],[12.35,.6],[13.7,.6]],1);
 run(false,-2.33,1.05,14.52,15.12,[[-1.35,.95],[.35,.5]],-1);
 run(true,11.25,14.51,.46,1.06,[],-1);
 box('chalk',10.13,.9,-2.94,15.11,1.3,-2.925);box('chalk',15.105,.9,-2.92,15.12,1.3,1.05); // splashback
 const tray=(c,x,z)=>{box(c,x,.9,z,x+.44,.915,z+.36);for(const[a,b,d,e]of[[x,z,x+.44,z+.02],[x,z+.34,x+.44,z+.36],[x,z,x+.02,z+.36],[x+.42,z,x+.44,z+.36]])box(c,a,.9,b,d,.98,e)};
 tray('chalk',11.42,-2.78);tray('mug',14.05,-2.78);tray('navy',12.86,-2.8);box('water',12.88,.94,-2.78,13.28,.945,-2.46);
 for(let i=0;i<5;i++){cyl(['plastic','dark','plastic','amber','dark'][i],.055,.24,10.28+i*.13,1.02,-2.84);cyl('black',.025,.04,10.28+i*.13,1.16,-2.84)}
 for(let i=0;i<3;i++)cyl('chalk',.05+.012*i,.13+.03*i,14.72+i*.13,.965+.015*i,-2.1-i*.1,0,0,.055+.012*i,24);
 // enlarger, paper safe, timer, lamp on the dry bench
 const e=13.2,z=.8;box('plastic',e-.25,.9,.52,e+.25,.93,1.0);cyl('steel',.022,.85,e,1.35,1.0);box('body',e-.05,1.42,z-.04,e+.05,1.48,1.02);cyl('body',.085,.26,e,1.55,z,0,0,.06);cyl('black',.05,.12,e,1.36,z,0,0,.085);cyl('black',.028,.06,e,1.28,z);
 box('body',12.55,.9,.72,12.85,1.02,.95);box('amber',12.6,.94,.715,12.7,.98,.721);for(let i=0;i<4;i++)rbox('card',.004,11.5+i*.004,.9+i*.055,.62,11.85,.953+i*.055,.95);sheets(12.15,.9,.76,8);rbox('olive',.006,13.75,.9,.62,14.2,1.18,.98);
 // drying line over the sinks
 cyl('steel',.003,4.96,12.62,1.98,-2.5,0,PI/2);for(let i=0;i<9;i++){const x=11.0+i*.33;add('ph'+i%4,new T.PlaneGeometry(.2,.25),x,1.84,-2.5,0,(rnd()-.5)*.3);box('ply',x-.01,1.95,-2.51,x+.01,2.0,-2.49)}
 // yellow safelights, fitted but switched off
 for(const x of[11.7,13.7]){box('black',x-.18,2.14,-2.94,x+.18,2.4,-2.86);box('amber',x-.15,2.17,-2.86,x+.15,2.37,-2.85)}
 box('ply',11.4,1.62,.84,14.4,1.645,1.06);for(const x of[11.6,12.9,14.2])box('steel',x,1.48,1.03,x+.02,1.62,1.06);for(let x=11.5;x<14.2;){const w=.08+rnd()*.12;rnd()>.3?rbox(['card','olive','plastic','dark'][Math.floor(rnd()*4)],.004,x,1.645,.87,x+w,1.76+rnd()*.14,1.04):cyl(rnd()>.5?'amber':'plastic',.045,.2,x+.05,1.745,.95);x+=w+.05}
 // television on wheels: 50 inch screen facing the door
 const X=12.75,Z=-.95,hw=.575;rbox('black',.008,X-.03,1.03,Z-hw,X+.045,1.73,Z+hw);pbox('tv',X-.0315,1.07,Z-hw+.03,X-.0302,1.705,Z+hw-.03);rbox('dark',.01,X+.045,1.18,Z-.3,X+.09,1.58,Z+.3);pbox('chalk',X-.0312,1.044,Z-.03,X-.0302,1.052,Z+.03);
 for(const q of[-.22,.22]){rbox('steel',.012,X+.09,.12,Z+q-.025,X+.14,1.6,Z+q+.025);rbox('dark',.01,X-.27,.075,Z+q-.03,X+.37,.12,Z+q+.03);for(const a of[-.25,.35]){cyl('black',.034,.028,X+a,.034,Z+q,PI/2);cyl('steel',.01,.05,X+a,.07,Z+q)}}
 rbox('dark',.006,X-.2,.62,Z-.32,X+.12,.645,Z+.32);rbox('body',.006,X-.17,.645,Z-.215,X+.1,.735,Z+.215);pbox('black',X-.1712,.675,Z-.17,X-.1702,.705,Z+.05);rbox('dark',.004,X-.14,.735,Z-.19,X+.09,.79,Z+.19);
 cab('black',.005,[X+.1,1.3,Z+.1],[X+.17,1.0,Z+.12],[X+.13,.75,Z+.1],[X+.2,.35,Z+.2],[X+.3,.02,Z+.5],[X+.8,.01,Z+.9],[14.35,.01,.2]);block(X-.27,Z-hw,X+.38,Z+hw)}
// warning light and sign above darkroom door
box('black',9.95,2.2,.4,10,2.32,.72);box('exred',9.944,2.22,.42,9.95,2.3,.7);add('sgd',new T.PlaneGeometry(.36,.09),9.994,2.42,.56,0,-PI/2);
// framed prints on the far wall
box('frame',0,1.15,.7,.035,1.95,1.5);add('ph1',new T.PlaneGeometry(.56,.7),.04,1.55,1.1,0,PI/2);
box('frame',0,1.15,1.7,.035,1.95,2.5);add('ph3',new T.PlaneGeometry(.56,.7),.04,1.55,2.1,0,PI/2);


/* ---------- Photography kit ---------- */
grp='roof';add('sgo',new T.PlaneGeometry(1.45,.18),15.75,-RISE+2.51,18.602);grp='base';
at(1.2,1);
at(1.55,.97);
// light box with slides, camera bodies, lenses, colour chart (worktop at .9)
box('plastic',4.45,.9,4.3,5.75,.96,4.86);box('light',4.5,.96,4.34,5.7,.964,4.82);for(let y=0;y<4;y++)for(let x=0;x<9;x++)if((x*5+y*3)%7){pbox('chalk',4.56+x*.12,.964,4.38+y*.1,4.61+x*.12,.967,4.43+y*.1);pbox('dark',4.567+x*.12,.967,4.39+y*.1,4.603+x*.12,.968,4.42+y*.1)}
cyl('black',.03,.045,5.3,.99,4.6);at();
const slr=(x,y,z)=>{box('black',x-.07,y,z-.03,x+.07,y+.09,z+.03);box('black',x-.025,y+.09,z-.03,x+.025,y+.125,z+.025);box('black',x-.075,y,z-.05,x-.045,y+.09,z);cyl('dark',.036,.09,x+.01,y+.045,z-.07,PI/2);cyl('lens',.03,.004,x+.01,y+.045,z-.116,PI/2)};
slr(2.55,.9,5.45);slr(5.85,.9,5.55);for(let i=0;i<4;i++)cyl('black',.032+.004*(i%2),.07+.03*i,2.45+i*.1,.935+.015*i,5.78);add('chart',new T.PlaneGeometry(.28,.19),5.8,.904,5.8,-PI/2,0,.2);
/* ---------- Photo set against the back wall: paper roll, sweep, two studio lights, camera ---------- */
{const X=2.6,w=1.36;for(const e of[-1,1]){const x=X+e*(w+.14);cyl('black',.016,2.36,x,1.18,.34);for(let i=0;i<3;i++){const a=i*2.094+(e>0?.5:2.6);cab('black',.009,[x,.55,.34],[x+Math.cos(a)*.2,.28,.34+Math.sin(a)*.16],[x+Math.cos(a)*.38,.01,.34+Math.sin(a)*.28])}cyl('steel',.024,.05,x,1.3,.34);block(x-.05,.28,x+.05,.4)}
 cyl('black',.018,2*w+.4,X,2.37,.34,0,PI/2);cyl('paper',.055,2*w,X,2.36,.34,0,PI/2,.055,24);
 const pr=[];for(let y=2.36;y>.62;y-=.35)pr.push([y,.395]);for(let i=0;i<=8;i++){const a=i/8*PI/2;pr.push([.62-.6*Math.sin(a),.395+.6*(1-Math.cos(a))])}pr.push([.012,1.6],[.012,2.35]);
 let l=0,Lt=0;for(let i=1;i<pr.length;i++)Lt+=Math.hypot(pr[i][0]-pr[i-1][0],pr[i][1]-pr[i-1][1]);const P=[],U=[],N=[],V=[];for(let i=1;i<pr.length;i++){const[a,b]=pr[i-1],[c,d]=pr[i],h=Math.hypot(a-c,b-d),v0=l/Lt,v1=(l+h)/Lt;l+=h;for(const[x,y,z,u,v]of[[X-w,c,d,0,v1],[X+w,c,d,1,v1],[X+w,a,b,1,v0],[X-w,c,d,0,v1],[X+w,a,b,1,v0],[X-w,a,b,0,v0]]){P.push(x,y,z);U.push(u,v);V.push(u,v)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(V),2));g.computeVertexNormals();g.userData={uv1:new Float32Array(U),ch:[[P.length/3,2*w,Lt]]};add('bg',g);
 for(const e of[-1,1]){const x=X+e*1.55,z=2.35,yaw=-e*.62;cyl('black',.014,1.9,x,.95,z);cyl('steel',.02,.05,x,1.1,z);for(let i=0;i<3;i++){const a=i*2.094+.3;cab('black',.009,[x,.6,z],[x+Math.cos(a)*.22,.3,z+Math.sin(a)*.22],[x+Math.cos(a)*.4,.01,z+Math.sin(a)*.4])}item(x-.12,z-.12,x+.12,z+.12);
  const sx=Math.sin(yaw)*-1,sz=-Math.cos(yaw),hb=(d,y=0)=>[x+sx*d,1.93+y-d*.22,z+sz*d]; // head points at the paper
  const dir=new T.Vector3(sx,-.22,sz).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir),eu=new T.Euler().setFromQuaternion(q);const put=(mt,geo,d)=>{const c=hb(d);add(mt,geo,c[0],c[1],c[2],eu.x,eu.y,eu.z)};
  put('dark',new T.CylinderGeometry(.065,.065,.26,20),.02);const sb=new T.CylinderGeometry(.46,.09,.34,4,1,true);sb.rotateY(PI/4);put('black',sb,.32);const fc=new T.CylinderGeometry(.45,.45,.012,4);fc.rotateY(PI/4);put('chalk',fc,.485);cab('black',.005,hb(-.1),[x-sx*.2,1.4,z-sz*.12],[x-sx*.08,.5,z-sz*.06],[x-sx*.3,.012,z-sz*.3])}
 cyl('oak',.17,.04,X,.62,1.35);for(let i=0;i<4;i++)cyl('steel',.011,.6,X+.12*Math.cos(i*PI/2+.8),.31,1.35+.12*Math.sin(i*PI/2+.8));item(X-.15,1.2,X+.15,1.5);
 const x=2.75,z=3.35;for(let i=0;i<3;i++){const a=i*2.094+.4;cyl('black',.013,1.28,x+.22*Math.cos(a),.62,z+.22*Math.sin(a),-.345*Math.sin(a),.345*Math.cos(a))}cyl('black',.02,.35,x,1.25,z);rbox('dark',.006,x-.05,1.42,z-.05,x+.05,1.47,z+.05);cab('dark',.007,[x,1.44,z+.04],[x+.06,1.4,z+.18],[x+.09,1.34,z+.32]);slr(x,1.475,z);item(x-.2,z-.2,x+.2,z+.2)}
// the huge cutting mat on the floor
rbox('matg',0,4.9,.003,2.05,7.9,.012,4.05);add('cmat',new T.PlaneGeometry(3,2),6.4,.0128,3.05,-PI/2);rbox('steel',.001,5.7,.012,3.3,7.2,.016,3.36,0,.12);rbox('org',.004,6.5,.012,2.6,6.66,.03,2.63,0,.5);add('art2',new T.PlaneGeometry(.84,.6),5.6,.0145,2.6,-PI/2,0,.08);
at(1.2,1);
// copy stand on the end of the bench
box('dark',7.0,.86,4.3,7.7,.9,4.95);for(const X of[7.02,7.62])box('steel',X,0,4.32,X+.05,.86,4.93);cyl('steel',.022,1.0,7.35,1.4,4.88);box('black',7.31,1.55,4.62,7.39,1.61,4.9);slr(7.35,1.44,4.62);add('ph1',new T.PlaneGeometry(.24,.3),7.35,.905,4.58,-PI/2);for(const q of[-1,1]){cyl('steel',.01,.5,7.35+q*.3,1.1,4.7,0,q*.25);cyl('pale',.07,.1,7.35+q*.36,1.34,4.68,0,q*-.7,.03)}item(7.0,4.3,7.7,4.95,.45);

/* ---------- Courtyard on the right of the corridor ---------- */
at();grp='yard';
{const Y=-.52,X0=12.66,X1=25,Z0=6.1,Z1=13; // open court, about 12 x 7 m, with prefab huts on every side
DEN=34;quad('pave',[[X0-.04,Y,Z1+.2],[X1,Y,Z1+.2],[X1,Y,Z0],[X0-.04,Y,Z0]],[[0,0],[1,0],[1,1],[0,1]]);box('kerb',16.3,Y,8.0,22.6,Y+.07,11.3);quad('grass',[[16.4,Y+.085,11.2],[22.5,Y+.085,11.2],[22.5,Y+.085,8.1],[16.4,Y+.085,8.1]],[[0,0],[1,0],[1,1],[0,1]]);
// hut wall: ax = runs along x; n = face plane; d = way it faces; w = window starts; doors = door starts
const hut=(mat,ax,a0,a1,n,d,b,top,w,ds=[])=>{const B=(mt,a,y,p,a2,y2,q)=>{const u=Math.min(n+d*p,n+d*q),v=Math.max(n+d*p,n+d*q);ax?box(mt,a,y,u,a2,y2,v):box(mt,u,y,a,v,y2,a2)};B(mat,a0,b,-.08,a1,top,0);
 for(const o of w){const f=top-.62;B('white',o,f-2.1,0,o+1.3,f-1.2,.02);B('white',o,f,0,o+1.3,top-.02,.02);B('dark',o,f-1.2,0,o+1.3,f,.012);const k=.45+rnd()*.35;for(let e=o+1.3-k;e<o+1.22;e+=.09)add('blind',new T.PlaneGeometry(.075,1.08),ax?e+.04:n+d*.016,f-.6,ax?n+d*.016:e+.04,0,ax?(d>0?0:PI):d*PI/2);for(const e of[0,.42,1.25])B('frame',o+e,f-1.2,0,o+e+.05,f,.035);B('frame',o,f-.4,0,o+.45,f-.35,.035);B('frame',o,f-.05,0,o+1.3,f,.035);B('white',o-.04,f-1.25,0,o+1.34,f-1.2,.07)}
 for(const o of ds){B('door',o,Y+.36,0,o+.86,Y+2.4,.02);B('white',o-.06,Y+.36,0,o,Y+2.46,.04);B('white',o+.86,Y+.36,0,o+.92,Y+2.46,.04);B('white',o-.06,Y+2.4,0,o+.92,Y+2.46,.04);B('steel',o+.74,Y+1.3,.02,o+.8,Y+1.46,.045);for(let i=0;i<2;i++)B('kerb',o-.1,Y,0,o+.96,Y+.18*(2-i),.42+.34*i);
  for(const e of[-.08,.94]){for(const p of[.06,.7]){const c=ax?[o+e,n+d*p]:[n+d*p,o+e];cyl('steel',.018,1.0,c[0],Y+.72,c[1])}const c=q=>ax?[o+e,Y+1.22,n+d*q]:[n+d*q,Y+1.22,o+e];cab('steel',.018,c(.0),c(.35),c(.72))}}};
// north: long dark hut joined on to the photography hut
hut('clad',true,13.14,X1+.1,Z0,1,-.62,2.55,[14.3,16.5,20.9,23.0],[18.9]);DEN=14;box('white',13.1,2.55,2.2,25.4,2.75,6.25);box('felt',13.08,2.75,2.18,25.42,2.8,6.27);box('clad',15.3,-.6,2.2,25.1,2.55,2.28);DEN=34;
// east: paler hut, a bit taller
hut('cladg',false,5.4,13.6,X1,-1,-.62,2.9,[6.0,8.0,11.7],[10.1]);DEN=14;box('white',24.75,2.9,2.0,29.4,3.12,13.7);box('felt',24.73,3.12,1.98,29.42,3.17,13.72);box('cladg',29.1,-.6,2.2,29.2,2.9,13.6);box('cladg',25,-.6,2.2,29.2,2.9,2.28);DEN=34;
// south: back of the stone front range, then a brown hut that also faces the road
box('brick',12.655,GL-.1,13,20.1,1.95,13.2);for(const x of[14.2,17.1]){box('white',x,.15,12.98,x+1.7,1.25,13);for(let i=0;i<3;i++)box('dark',x+.06+i*.54,.21,12.97,x+.54+i*.54,1.19,12.985)}
hut('cladb',true,20.1,29.2,13.1,-1,-.62,2.45,[20.7,22.8]);hut('cladb',true,20.1,29.2,16.0,1,GL-.2,2.45,[21.0,23.2,25.4,27.4]);DEN=14;box('cladb',29.12,GL-.2,13.1,29.2,2.45,16);box('white',20.1,2.45,12.95,29.4,2.65,16.2);box('felt',20.08,2.65,12.93,29.42,2.7,16.22);DEN=40;
// our own hut and the corridor wall
box('clad',12.62,2.02,6.12,12.66,H+.03,8.7);box('clad',12.62,-.62,8.7,12.66,H+.03,13.02);box('clad',9.96,-2.1,6.155,10,H+.03,13.2);box('clad',9.96,2.2,13.16,12.66,H+.03,13.2);
// pipes, bins, bench, crates, gas bottles, air-con, weeds
for(const[x,z]of[[13.0,6.2],[24.9,13.0],[20.2,12.9],[24.9,6.2]]){cyl('dark',.036,3.1,x,1,z);for(const y of[-.1,1,2.1])cyl('dark',.043,.05,x,y,z)}
for(const[x,z,h]of[[17.9,6.5,.62],[18.45,6.55,.6]]){cyl('steel',.24,h,x,Y+h/2,z,0,0,.26,26);cyl('steel',.27,.03,x,Y+h+.015,z,0,0,.27,26)}
for(let i=0;i<4;i++)rbox('ply',.004,18.4+i*.0,Y+.5,9.2+i*.11,20.1,Y+.535,9.29+i*.11);for(let i=0;i<2;i++)rbox('ply',.004,18.4,Y+.68+i*.15,9.13-i*.03,20.1,Y+.79+i*.15,9.16-i*.03);for(const x of[18.6,19.85]){rbox('dark',.004,x,Y+.08,9.2,x+.05,Y+.5,9.25);rbox('dark',.004,x,Y+.08,9.55,x+.05,Y+.5,9.6);rbox('dark',.004,x,Y+.45,9.1,x+.05,Y+.95,9.14)}
for(let i=0;i<3;i++){rbox('ply',0,13.2,Y+.02+i*.17,10.6,13.95,Y+.16+i*.17,10.63);rbox('ply',0,13.2,Y+.02+i*.17,11.1,13.95,Y+.16+i*.17,11.13);for(const q of[13.22,13.9])rbox('ply',0,q,Y+.02+i*.17,10.6,q+.03,Y+.18+i*.17,11.13)}
for(let i=0;i<2;i++){cyl(i?'exred':'olive',.15,1.05,23.6+i*.36,Y+.53,12.75,0,0,.15,24);cyl('steel',.05,.14,23.6+i*.36,Y+1.13,12.75)}
rbox('body',.01,24.5,1.1,9.0,24.98,1.65,9.8);for(let i=0;i<9;i++)rbox('dark',0,24.495,1.16+i*.05,9.05,24.502,1.18+i*.05,9.52);cab('chalk',.018,[24.8,1.1,9.1],[24.9,.6,9.06],[24.94,.1,9.05],[24.94,Y,9.05]);
cyl('mug',.17,.32,15.1,Y+.16,6.6,0,0,.22,24);cyl('moss',.2,.06,15.1,Y+.32,6.6);cyl('mug',.13,.26,15.6,Y+.13,6.55,0,0,.17,24);cyl('dark',.03,3.4,22.9,1.2,8.6);rbox('body',.01,22.75,2.85,8.52,23.05,2.97,8.68); // tubs, lamp post
const tuft=(x,z,n,R,h0)=>{for(let i=0;i<n;i++){const a=rnd()*6.3,h=h0*(.5+rnd());add('moss',new T.CylinderGeometry(.001,.007,h,4),x+Math.cos(a)*R*rnd(),Y+h/2+.02,z+Math.sin(a)*R*rnd(),(rnd()-.5)*.8,0,(rnd()-.5)*.8)}};
for(const[x,z]of[[13.05,7.1],[13.6,6.35],[14.1,12.8],[12.85,9.9],[17.2,12.8],[24.7,7.6],[16.2,8.4],[22.7,10.8],[20.6,6.4]])tuft(x,z,8,.07,.22);
for(const[x,z]of[[21.6,10.5],[17.3,8.9],[15.1,6.6]])tuft(x,z,46,.24,.5)}
DEN=60;
for(const[a,b]of[[6.7,14.9],[16.6,20.08]])box('stone',a,GL-.4,17.52,b,1.95,17.6);box('stone',14.9,-RISE+2.1,17.52,16.6,1.95,17.6);box('stone',6.7,GL-.4,13.0,6.78,1.95,17.55);box('stone',6.7,GL-.4,13.0,10,1.95,13.08);box('stone',20.0,GL-.4,15.9,20.08,1.95,17.55); // stone front
for(const x of[7.7,11.1,17.35]){box('white',x,.35,17.6,x+2.1,1.35,17.63);for(let i=0;i<4;i++)box('dark',x+.06+i*.505,.42,17.62,x+.5+i*.505,1.28,17.635)}
block(6.7,17.4,14.9,17.6);block(16.6,17.4,20.1,17.6);block(14.35,18.4,14.55,18.55);block(16.97,18.4,17.1,18.55);
/* ---------- Outside ---------- */
grp='out';const lawn=(x0,x1)=>{for(const[z0,y0,z1,y1]of[[-14,-.6,6.3,-.6],[6.3,-.6,13,GL],[13,GL,26,GL]])quad('grass',[[x0,y1,z1],[x1,y1,z1],[x1,y0,z0],[x0,y0,z0]],[[0,0],[1,0],[1,1],[0,1]])};DEN=16;lawn(-16,34);
DEN=1;for(const[x0,x1,z0,z1,y]of[[-90,95,-90,-14,-.6],[-90,95,26,95,GL]])quad('grass',[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]],[[0,0],[1,0],[1,1],[0,1]]);lawn(-90,-16);lawn(34,95);DEN=16;
box('tar',14.35,GL-.1,17.6,17.15,-RISE-.012,20.1);at(0,RZ-7.9,GL+.6);
DEN=10;box('tar',-40,-.6,13.2,40,-.565,14.9);box('kerb',-40,-.6,14.9,40,-.55,15.05);box('tar',-40,-.6,15.05,40,-.59,20.5);at(0,1);DEN=20; // path and road
box('clad',-14,-.6,-.6,-2.3,3.35,5.3);box('white',-14.2,3.35,-.8,-2.3,3.55,5.5);box('felt',-14.2,3.55,-.8,-2.28,3.6,5.5); // taller hut next door
for(const x of[-6.2,-11.5]){box('white',x,-.4,5.3,x+1.3,.95,5.34);box('white',x,2.3,5.3,x+1.3,3.35,5.34);box('dark',x,.95,5.3,x+1.3,2.3,5.33);box('blind',x+.5,1,5.33,x+1.25,2.25,5.335)}
at(2,1);DEN=5;{const z=-20;box('brick',-4,-.6,z-9,3,31,z);for(const x of[-4.15,2.85])box('white',x,-.6,z-.1,x+.3,31.3,z+.15);box('white',-4.2,31,z-9,3.2,31.5,z+.15); // stair tower
 for(let i=0;i<10;i++)box('dark',.2,1.5+i*3,z,2,2.2+i*3,z+.05);box('dark',3,-.6,z-9,4.8,30,z-2);box('brick',4.8,-.6,z-8,11.5,34,z-.5);
 box('ward',11.5,-.6,z-12,34,29.4,z-3);box('white',11.4,29.4,z-12,34.2,30.2,z-2.8);box('brick',34,-.6,z-14,44,31,z-2);for(let i=0;i<4;i++)cyl('white',1.1,1.4,15+i*4,30.9,z-7)}
at(0,1);DEN=3;box('white',-40,-.6,-26,-14,6.2,-14);box('dark',-40,2.2,-14,-14,4.2,-13.95);box('felt',-41,6.2,-27,-13,6.6,-13);
DEN=40;at(0,RZ-7.9,GL+.6);cyl('dark',.04,2.6,-2.8,.7,15.9);cyl('exred',.42,.03,-2.8,2.3,15.96,PI/2);cyl('navy',.34,.035,-2.8,2.3,15.962,PI/2);for(const a of[.785,-.785])add('exred',new T.BoxGeometry(.7,.07,.04),-2.8,2.3,15.965,0,0,a);

at();grp='base';DEN=62;
const LM=flush();

return{H,W,EYE,RISE,RAMP_LEN,RZ,R,ROOMS,floorY,G,m,solid,planW,planGl,doors,holes,charts,LM,ALB,EMIT,NOLM};
}
