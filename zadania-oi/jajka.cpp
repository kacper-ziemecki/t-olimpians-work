// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech f(d, e) to najwieksza liczba pieter, ktore da sie zbadac d zrzutami, gdy wolno stluc e jajek.
// 2. Po zrzucie zostaje f(d-1, e-1) pieter ponizej albo f(d-1, e) powyzej, wiec f(d, e) = f(d-1, e-1) + f(d-1, e) + 1. Daje to sume C(d, i) dla i = 1..e.
// 3. Bierzemy najmniejsze d, dla ktorego f(d, e) wystarcza na nieznane pietra, i zrzucamy z pietra lo + f(d-1, e-1) + 1.
// 4. Wiecej niz 27 jajek nic nie daje, bo 2^27 > 10^8. Przy jednym jajku idziemy po kolei pietro po pietrze.
// 5. To zadanie z biblioteka: zamiast main piszemy trzy funkcje.
#include<bits/stdc++.h>
#include "jajmod.h"
#include "jaj.h"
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

long long lo, hi; // lo na pewno wytrzyma, hi na pewno rozbije
int e;            // ile jajek mozna jeszcze stluc
int d;            // ile zrzutow wystarczy

// ile pieter da sie zbadac z zrzutami i j jajkami
long long f(int z, int j){
    long long c = 1, s = 0;
    for(int i = 1; i <= j && i <= z; i++){
        c = c * (z - i + 1) / i;
        s += c;
        if(s > 1000000000) break; // i tak wiecej niz potrzeba
    }
    return s;
}

void nowy_eksperyment(){
    lo = 0;
    hi = wysokosc + 1;
    e = min(jajka, 27);
    wiem = NIE;
    d = 1;
    if(e > 1) while(f(d, e) < hi - lo - 1) d++;
}

void daj_pytanie(){
    if(e == 1){
        pietro = lo + 1;
        return;
    }
    while(f(d - 1, e) >= hi - lo - 1) d--; // po odpowiedzi moze wystarczyc mniej zrzutow
    pietro = min(lo + f(d - 1, e - 1) + 1, hi - 1);
}

void analizuj_odpowiedz(){
    if(odpowiedz == TAK) lo = pietro;
    else hi = pietro, e--;
    if(hi - lo == 1){
        wiem = TAK;
        x = lo;
    }
}
