// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dla cyfry dziesietnej v bierzemy tablice z jedynkami tylko tam, gdzie standardowa tablica ma v. Pytanie z PIN-em zlozonym z 0 i 1 sprawdza wtedy, czy v stoi dokladnie na pozycjach z jedynkami.
// 2. Dla kolejnych cyfr v sprawdzamy zbiory pozycji wsrod jeszcze wolnych, od najmniejszych (najpierw zbior pusty, czyli "v nie wystepuje").
// 3. Sprawdzenie wszystkich 10000 PIN-ow pokazuje, ze to najwyzej 25 pytan (limit to 30).
// 4. To zadanie z biblioteka hsm.h: program nie czyta wejscia i konczy sie wywolaniem wynik.
#include<bits/stdc++.h>
#include "hsm.h"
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

void solve(){
    int pin[4] = {};
    vector<int> zbiory(16);
    iota(zbiory.begin(), zbiory.end(), 0);
    stable_sort(zbiory.begin(), zbiory.end(), [](int a, int b){ return __builtin_popcount(a) < __builtin_popcount(b); });
    int wolne = 15; // pozycje bez znanej cyfry
    for(int v = 0; v < 10 && wolne; v++){
        int a[16];
        for(int i = 0; i < 16; i++) a[i] = i % 10 == v;
        for(int z : zbiory) if((z & ~wolne) == 0){
            int p[4];
            for(int i = 0; i < 4; i++) p[i] = z >> i & 1;
            if(!sprawdz(p, a)) continue;
            for(int i = 0; i < 4; i++) if(p[i]) pin[i] = v;
            wolne &= ~z;
            break;
        }
    }
    wynik(pin);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
