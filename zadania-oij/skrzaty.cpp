// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skrzaty (skr) - VI OIG, etap II

    Obserwacje:
    1. S - zbiór stanowisk, na których może być Bajtazyl na początku godziny. Spotkanie w godzinie i
       jest możliwe, gdy stanowisko n nie jest obserwowane i S zawiera stanowisko nieobserwowane;
       wtedy wynik to i - 1. Jeśli to się nie zdarzy, wynik to m.
    2. Gdy S zawiera stanowisko nieobserwowane, Bajtazyl może przejść na dowolne nieobserwowane:
       S := dopełnienie(G) + (S cz. wsp. G). Inaczej S się nie zmienia.
    3. Na początku S = {1}; po pierwszym ruchu trzymamy dopełnienie T = (stanowiska poza S).
       Wtedy T := T cz. wsp. G (tylko maleje), a warunek "S nie mieści się w G" to |T| + |G| - |T cz. wsp. G| < n.
       Przecięcie liczymy, przeglądając G i tablicę znaczników - łącznie O(suma k).
    Złożoność: O(n + suma k_i).
*/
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

static char buf[1 << 16];
int bl = 0, bp = 0;
int gc(){
    if(bp == bl){ bl = fread(buf, 1, sizeof buf, stdin); bp = 0; if(bl <= 0) return -1; }
    return buf[bp++];
}
int czytaj(){
    int c = gc();
    while(c != -1 && (c < '0' || c > '9')) c = gc();
    int x = 0;
    while(c >= '0' && c <= '9'){ x = x * 10 + (c - '0'); c = gc(); }
    return x;
}

void solve(){
    int n = czytaj(), m = czytaj();
    vector<char> zn(n + 1, 0); // znaczniki elementów T
    vector<int> T, G, nowe;
    bool wolny = false; // czy Bajtazyl już mógł się ruszyć (wtedy S = dopełnienie T)
    for(int i = 1; i <= m; i++){
        int k = czytaj();
        G.resize(k);
        for(auto &x : G) x = czytaj();
        bool nObs = (G.back() == n); // stanowisko Bajtomira obserwowane
        bool moze;                    // czy S zawiera stanowisko nieobserwowane
        if(!wolny) moze = (G[0] != 1);
        else {
            int wsp = 0;
            for(int x : G) wsp += zn[x];
            moze = (long long)T.size() + k - wsp < n;
        }
        if(moze && !nObs){ cout << i - 1 << endl; return; }
        if(!moze) continue;
        if(!wolny){
            wolny = true;
            T = G;
            for(int x : T) zn[x] = 1;
        }
        else {
            nowe.clear();
            for(int x : G) if(zn[x]) nowe.pb(x);
            for(int x : T) zn[x] = 0;
            for(int x : nowe) zn[x] = 1;
            swap(T, nowe);
        }
    }
    cout << m << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
