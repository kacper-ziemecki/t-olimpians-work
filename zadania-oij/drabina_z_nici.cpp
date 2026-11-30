// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Drabina z nici (dra) - XVII OIJ, II etap

    Obserwacje:
    1. Drabina o k = N / 2 rzędach ma 2(k - 1) nici pionowych i k - 2 poziomych, razem 3k - 4.
       Igły w narożnikach (pierwszy i ostatni rząd) mają stopień 1, wszystkie pozostałe stopień 3.
       Jeśli N jest nieparzyste, M != 3k - 4 albo stopnie się nie zgadzają - odpowiedź NIE.
    2. Bierzemy dowolny narożnik x1 (stopień 1) i jego jedynego sąsiada x2 - to rząd 2 lewej kolumny.
       Igła y2 (rząd 2 prawej kolumny) jest jednym z dwóch pozostałych sąsiadów x2, a y1 - sąsiadem
       y2 o stopniu 1. Próbujemy wszystkich (co najwyżej 4) możliwości.
    3. Mając rzędy 1..i, kolejną igłę lewej kolumny wyznaczamy jednoznacznie: to sąsiad L[i] różny
       od L[i-1] i R[i] (analogicznie po prawej). Tak budujemy wszystkie k rzędów.
    4. Na koniec sprawdzamy, że wszystkie 3k - 4 nici drabiny istnieją, a igły są różne. Ponieważ
       M = 3k - 4 i nie ma powtórzonych nici, graf jest wtedy dokładnie tą drabiną.
    Złożoność: O(N + M).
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

int n, m;
vector<vector<int>> g;
vector<int> L, R; // lewa i prawa kolumna, od góry

bool polaczone(int a, int b){ // stopnie <= 3, więc to O(1)
    for(int x : g[a]) if(x == b) return true;
    return false;
}

// próba odtworzenia drabiny z pierwszymi rzędami (x1, y1), (x2, y2) - obs. 3 i 4
bool buduj(int x1, int x2, int y1, int y2){
    int k = n / 2;
    L = {x1, x2};
    R = {y1, y2};
    vector<char> uzyta(n + 1, 0);
    for(int v : {x1, x2, y1, y2}){
        if(uzyta[v]) return false;
        uzyta[v] = 1;
    }
    while((int)L.size() < k){
        int i = L.size() - 1, nx = -1, ny = -1;
        for(int v : g[L[i]]) if(v != L[i-1] && v != R[i]){ if(nx != -1) return false; nx = v; }
        for(int v : g[R[i]]) if(v != R[i-1] && v != L[i]){ if(ny != -1) return false; ny = v; }
        if(nx == -1 || ny == -1 || nx == ny || uzyta[nx] || uzyta[ny]) return false;
        uzyta[nx] = uzyta[ny] = 1;
        L.pb(nx);
        R.pb(ny);
    }
    for(int i = 0; i + 1 < k; i++)
        if(!polaczone(L[i], L[i+1]) || !polaczone(R[i], R[i+1])) return false; // nici pionowe
    for(int i = 1; i + 1 < k; i++)
        if(!polaczone(L[i], R[i])) return false;                                // nici poziome
    return true;
}

void solve(){
    cin >> n >> m;
    g.assign(n + 1, {});
    for(int i = 0; i < m; i++){
        int u, v;
        cin >> u >> v;
        g[u].pb(v);
        g[v].pb(u);
    }

    // obs. 1: warunki konieczne
    bool ok = (n % 2 == 0) && (m == 3 * (n / 2) - 4);
    int x1 = -1, jedynki = 0;
    for(int v = 1; v <= n && ok; v++){
        int d = g[v].size();
        if(d == 1){ jedynki++; x1 = v; }
        else if(d != 3) ok = false;
    }
    if(ok && jedynki == 4){
        int x2 = g[x1][0];
        for(int y2 : g[x2]){ // obs. 2: kandydaci na y2 i y1
            if(y2 == x1) continue;
            for(int y1 : g[y2]){
                if(y1 == x1 || g[y1].size() != 1) continue;
                if(buduj(x1, x2, y1, y2)){
                    string out = "TAK\n";
                    for(int i = 0; i < n / 2; i++) out += to_string(L[i]) + " " + to_string(R[i]) + "\n";
                    cout << out;
                    return;
                }
            }
        }
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
