// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Kazdy zajety sektor ma jednoznaczne miejsce docelowe, wiec przesuniecia tworza sciezki i cykle.
// 2. Sciezka (konczy sie wolnym sektorem): kopiujemy od konca, kazdy sektor raz - to minimum.
// 3. Cykl dlugosci 2: jedna zamiana (koszt 2). Cykl dlugosci L >= 3: kopia jednego sektora na wolne miejsce,
//    potem L kopii - koszt L + 1, nie gorzej niz L - 1 zamian (koszt 2L - 2).
// 4. Gdy dysk jest pelny, nie ma gdzie kopiowac - zostaja same zamiany.
// 5. Liczba polecen nie ma znaczenia, wiec przenosimy pojedyncze sektory.
#include<bits/stdc++.h>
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
    int n, p;
    cin >> n >> p;
    vector<vector<int>> plik(p + 1); // kolejne sektory kazdego pliku
    for(int i = 0; i < p; i++){
        int id, k;
        cin >> id >> k;
        while(k--){
            int pocz, dl;
            cin >> pocz >> dl;
            while(dl--) plik[id].pb(pocz++);
        }
    }

    vector<int> cel(n + 1), skad(n + 1); // cel[s] = dokad ma trafic tresc s (0 = wolny), skad = odwrotnosc
    int m = 0; // liczba zajetych sektorow
    for(auto &v : plik) for(int s : v){
        cel[s] = ++m;
        skad[m] = s;
    }

    bool nic = true;
    auto kopiuj = [&](int a, int b){
        cout << "K " << a << ' ' << b << " 1" << endl;
        nic = false;
    };

    // sciezki: zapelniamy wolne sektory, ktore maja byc zajete
    for(int s = 1; s <= m; s++) if(!cel[s]){
        int f = s;
        while(f <= m){
            int z = skad[f];
            kopiuj(z, f);
            cel[f] = f;
            cel[z] = 0;
            skad[f] = f;
            f = z;
        }
    }

    // cykle
    for(int s = 1; s <= m; s++) if(cel[s] != s){
        if(n == m || cel[cel[s]] == s){ // same zamiany
            while(cel[s] != s){
                int q = cel[s];
                cout << "Z " << s << ' ' << q << " 1" << endl;
                nic = false;
                swap(cel[s], cel[q]);
            }
        }
        else{ // sektor n jest wolny - uzywamy go jako schowka
            kopiuj(s, n);
            int f = s;
            while(skad[f] != s){
                kopiuj(skad[f], f);
                cel[f] = f;
                f = skad[f];
            }
            kopiuj(n, f);
            cel[f] = f;
        }
    }
    if(nic) cout << "NIC" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
