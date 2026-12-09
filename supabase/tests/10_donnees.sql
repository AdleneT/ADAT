-- Espace YOLOAD de test, au format d’avant la migration 005.
insert into adat_members(ws,email,member,role) values ('yoload','ine@x.fr','ine','admin'),('yoload','cam@x.fr','cam','membre'),('yoload','mal@x.fr','mal','membre'),('yoload','hug@x.fr','hug','lecture');
insert into adat_docs(ws,k,data) values
('yoload','c','[{"id":"c1","soc":"Kiess"},{"id":"c2","soc":"Oupi"}]'),
('yoload','tasks','[{"id":"t1","t":"Faire","o":"cam","done":false}]'),
('yoload','docs','[{"id":"d1","type":"facture","num":"F-2026-001","iss":"2026-12-01T10:00:00Z","date":"2026-12-01","cid":"c1","st":"attente","lines":[{"d":"Dev","q":2,"p":100,"r":20}]},{"id":"d2","type":"devis","num":"D-1","cid":"c1","st":"brouillon","lines":[]}]'),
('yoload','gm','{"projets":[{"id":"p1","t":"KIESS","ms":[]},{"id":"p2","t":"Oupi"}],"temps":[],"cfg":{"x":1}}'),
('yoload','roles','{"cam":"commercial","mal":"tech","ine":"admin","hug":"lecture"}'),
('yoload','roleDefs','{"admin":{"write":1,"delete":1,"invoice":1,"seeInv":1},"commercial":{"write":1,"delete":0,"invoice":0,"seeInv":1},"tech":{"write":1,"delete":0,"invoice":0,"seeInv":0},"lecture":{"write":0,"seeInv":1}}'),
('yoload','resaRes','["a","b"]'),
('yoload','co','{"rs":"YOLOAD"}'),
('yoload','_chat','[{"id":"m1","t":"salut"}]');
