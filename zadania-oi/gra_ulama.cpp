// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Jest 2048 = 2^11 liczb i po q pytaniach q + 1 mozliwosci klamstwa, wiec musi byc 2048 * (q + 1) <= 2^q. Najmniejsze takie q to 15.
// 2. 15 pytan wystarcza dzieki kodowi Hamminga: 11 bitow liczby + 4 bity kontrolne na pozycjach 1, 2, 4, 8.
// 3. Pytanie nr i brzmi: "czy i-ty bit kodu liczby x jest jedynka?".
// 4. W poprawnym kodzie xor pozycji z jedynkami daje 0. Po jednym klamstwie daje numer klamliwej odpowiedzi, ktora odwracamy.
// 5. To zadanie z biblioteka: zamiast main piszemy trzy funkcje.
#include<bits/stdc++.h>
#include "gramod.h"
#include "gra.h"
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

int nr;       // numer pytania, od 1 do 15
int odp[16];  // odpowiedzi

// i-ty bit kodu Hamminga liczby v
int bit_kodu(int v, int i){
    int b = 0, wyn = 0;
    for(int poz = 1; poz <= 15; poz++){
        if((poz & (poz - 1)) == 0) continue; // pozycja kontrolna
        int bit = v >> b++ & 1;
        if(poz == i) return bit;
        if(poz & i) wyn ^= bit; // gdy i jest potega dwojki, liczymy bit kontrolny
    }
    return wyn;
}

void nowa_gra(){
    nr = 0;
    wiem = NIE;
}

void daj_pytanie(){
    nr++;
    for(int v = 0; v < 2048; v++) pytanie[v] = bit_kodu(v, nr) ? TAK : NIE;
}

void analizuj_odpowiedz(){
    odp[nr] = odpowiedz == TAK;
    if(nr < 15) return;
    int s = 0; // numer klamliwej odpowiedzi albo 0
    for(int i = 1; i <= 15; i++) if(odp[i]) s ^= i;
    odp[s] ^= 1;
    int v = 0, b = 0;
    for(int poz = 1; poz <= 15; poz++) if(poz & (poz - 1)) v |= odp[poz] << b++;
    x = v;
    wiem = TAK;
}
