// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odrzucamy najwyzej K = n - k <= 10 dzieci, tak zeby w kazdej niezgodnej parze ktos odpadl (pokrycie wierzcholkowe).
// 2. Dziecko niezgodne z wiecej niz K innymi musi odpasc, bo inaczej odpadliby wszyscy ci inni. Para moze byc podana w obie strony, wiec granica to 2K wpisow.
// 3. Po odrzuceniu takich dzieci kazde pozostale jest w najwyzej 2K wpisach, wiec gdy zostalo ponad 2K * K par, to odpowiedz brzmi NIE.
// 4. Reszte rozwiazuje rekurencja: w pierwszej niepokrytej parze odpada jedno albo drugie dziecko. Glebokosc to najwyzej 10, czyli okolo 2^10 * 200 krokow.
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

int n, k, m, K;
int a[3000005], b[3000005], st[1000005];
bool out[1000005];
vector<int> e;         // pary, ktore zostaly do pokrycia
vector<int> akt, naj;  // odrzuceni w rekurencji i najlepszy wynik
int limit;             // ilu najwyzej mozna jeszcze odrzucic
bool jest;

void szukaj(int i){
    while(i < (int)e.size() && (out[a[e[i]]] || out[b[e[i]]])) i++;
    if(i == (int)e.size()){
        // kolejne rozwiazania musza byc juz lepsze
        naj = akt;
        jest = 1;
        limit = (int)akt.size() - 1;
        return;
    }
    if((int)akt.size() >= limit) return;
    for(int v : {a[e[i]], b[e[i]]}){
        out[v] = 1;
        akt.pb(v);
        szukaj(i + 1);
        akt.pop_back();
        out[v] = 0;
        if((int)akt.size() >= limit) return;
    }
}

void solve(){
    cin >> n >> k >> m;
    K = limit = n - k;
    for(int i = 0; i < m; i++){
        cin >> a[i] >> b[i];
        st[a[i]]++;
        st[b[i]]++;
    }
    for(int v = 1; v <= n; v++) if(st[v] > 2 * K) out[v] = 1, limit--;
    for(int i = 0; i < m && (int)e.size() <= 2 * K * K; i++) if(!out[a[i]] && !out[b[i]]) e.pb(i);
    if(limit >= 0 && (int)e.size() <= 2 * K * K) szukaj(0);
    if(!jest){
        cout << "NIE" << endl;
        return;
    }
    for(int v : naj) out[v] = 1;
    int ile = n - count(out + 1, out + n + 1, true);
    cout << ile << endl;
    for(int v = 1; v <= n; v++) if(!out[v]) cout << v << (--ile ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
