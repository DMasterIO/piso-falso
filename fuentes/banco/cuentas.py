# preguntas de calculo hechas por programa, con el resultado calculado
U="cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split()
Dz={3:"treinta",4:"cuarenta",5:"cincuenta",6:"sesenta",7:"setenta",8:"ochenta",9:"noventa"}
C={1:"ciento",2:"doscientos",3:"trescientos",4:"cuatrocientos",5:"quinientos",6:"seiscientos",7:"setecientos",8:"ochocientos",9:"novecientos"}
def pal(n):
    if n<30:return U[n]
    if n<100:return Dz[n//10]+(" y "+U[n%10] if n%10 else "")
    if n==100:return "cien"
    if n<1000:return C[n//100]+(" "+pal(n%100) if n%100 else "")
    k=("" if n//1000==1 else pal(n//1000)+" ")+"mil"
    return k+(" "+pal(n%1000) if n%1000 else "")
def todas():
    o=[]
    def a(d,q,r,h=None):
        if h is None:h="Es un número par" if r%2==0 else "Es un número impar"
        w=pal(r).capitalize();o.append((d,q,[w,str(r)],h))
    for x,y in [(6,8),(7,9),(8,9),(6,9),(7,7),(8,8),(6,6),(9,4),(8,4),(7,4),(9,3),(8,5),(7,6),(12,3),(11,5),(12,5)]:a(1,f"Resultado de {x} por {y}",x*y)
    for x,y in [(12,8),(13,6),(14,5),(15,6),(11,11),(16,5),(12,9),(25,6),(18,3),(15,8),(14,7),(20,15),(25,8),(13,13),(17,4),(19,3)]:a(3 if x*y>120 else 2,f"Resultado de {x} por {y}",x*y)
    for x,y in [(56,8),(72,8),(63,7),(96,8),(156,12),(100,4),(120,5),(90,6),(84,7),(200,8),(150,6),(132,11)]:a(2,f"Resultado de {x} dividido por {y}",x//y)
    for x,y in [(38,27),(45,36),(67,25),(58,34),(99,12),(75,48),(125,75),(150,85),(260,140)]:a(2,f"Resultado de {x} más {y}",x+y)
    for x,y in [(100,37),(90,35),(82,29),(150,65),(200,88),(73,38),(120,54),(500,125)]:a(2,f"Resultado de {x} menos {y}",x-y)
    for x in [18,27,35,46,64,85,125]:a(2,f"El doble de {x}",2*x)
    for x in [12,15,21,30,33]:a(2,f"El triple de {x}",3*x)
    for x in [70,90,130,250,500,96]:a(2,f"La mitad de {x}",x//2)
    for x in [25,36,64,81,121,144,400]:a(3 if x>100 else 2,f"Raíz cuadrada de {x}",round(x**.5))
    for x in [5,6,9,11,12,20]:a(3 if x>9 else 2,f"Resultado de elevar {x} al cuadrado",x*x)
    for p,x in [(10,350),(25,200),(50,180),(20,400),(75,80),(30,90),(5,200)]:a(3,f"El {p} por ciento de {x}",p*x//100)
    for q,r,d in [("Número romano que se escribe XL",40,3),("Número romano que se escribe con una C",100,2),("Número romano que se escribe con una M",1000,2),("Número romano que se escribe IX",9,1),("Número romano que se escribe XIV",14,2),("Número romano que se escribe XC",90,3),("Número romano que se escribe XXI",21,2),("Número romano que se escribe CD",400,3),("Número romano que se escribe con una X",10,1),
      ("Cantidad de kilos que tiene una tonelada",1000,1),("Cantidad de centímetros que tiene un metro",100,1),("Cantidad de metros que tiene un kilómetro",1000,1),("Cantidad de milímetros que tiene un centímetro",10,2),("Cantidad de segundos que tiene una hora",3600,3),("Cantidad de horas que tiene una semana",168,3),("Cantidad de semanas que tiene un año",52,2),("Cantidad de grados que tiene una circunferencia",360,2),("Cantidad de grados que tiene un ángulo recto",90,2),("Suma en grados de los ángulos de un triángulo",180,3),("Cantidad de caras que tiene un cubo",6,2),("Cantidad de aristas que tiene un cubo",12,3),("Cantidad de vértices que tiene un cubo",8,3),("Cantidad de unidades que hay en media docena",6,1),("Cantidad de minutos que tiene un cuarto de hora",15,1),("Cantidad de minutos que hay en tres horas",180,2),("Cantidad de cuartos que hay en dos enteros",8,2),("Cantidad de trimestres que tiene un año",4,2),("Cantidad de años que tienen dos lustros",10,3),("Cantidad de naipes que tiene la baraja española de Chile",40,3),("Cantidad de casillas que tiene un tablero de ajedrez",64,2),("Cantidad de puntos que suman las caras de un dado",21,3),("Cantidad de colores del arcoíris",7,1),("Cantidad de teclas que tiene un piano",88,3),("Cantidad de letras de la palabra murciélago",10,2)]:a(d,q,r)
    return o
