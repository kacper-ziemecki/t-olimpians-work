// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odwracamy czas: zaczynamy od uchwytow, ktore przetrwaly do konca, a potem od ostatniej obserwacji dokladamy puszczone.
// 2. Malpka wisi, gdy jest w jednej skladowej z malpka 1. Gdy dolozenie uchwytu z chwili t laczy jakas skladowa ze skladowa malpki 1, to wszystkie malpki z tej skladowej spadly w chwili t.
// 3. Skladowe trzymamy w strukturze zbiorow rozlacznych, a ich elementy na listach cyklicznych. Kazda malpka dostaje wynik raz.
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

const int N = 200005;
int oj[N], roz[N], nast[N], wynik[N]; // nast - nastepna malpka na liscie skladowej
int lapa[N][2];

int znajdz(int v){
    while(oj[v] != v) v = oj[v] = oj[oj[v]];
    return v;
}

// laczy skladowe a i b; malpki doczepione do malpki 1 dostaja czas t
void polacz(int a, int b, int t){
    if(b == -1) return;
    a = znajdz(a);
    b = znajdz(b);
    if(a == b) return;
    int wisi = znajdz(1);
    if(a == wisi || b == wisi){
        int s = a == wisi ? b : a, x = s;
        do{
            wynik[x] = t;
            x = nast[x];
        }while(x != s);
    }
    if(roz[a] < roz[b]) swap(a, b);
    oj[b] = a;
    roz[a] += roz[b];
    swap(nast[a], nast[b]); // laczy dwie listy cykliczne w jedna
}

void solve(){
    int n, m;
    cin >> n >> m;
    for(int i = 1; i <= n; i++){
        cin >> lapa[i][0] >> lapa[i][1];
        oj[i] = nast[i] = i;
        roz[i] = 1;
    }
    wynik[1] = -1;
    vector<pair<int,int>> obs(m); // puszczony uchwyt: kto i kogo
    for(auto &[a, b] : obs){
        int l;
        cin >> a >> l;
        b = lapa[a][l - 1];
        lapa[a][l - 1] = -1;
    }
    // uchwyty, ktore zostaly do konca
    for(int i = 1; i <= n; i++) for(int j = 0; j < 2; j++) polacz(i, lapa[i][j], -1);
    for(int t = m - 1; t >= 0; t--) polacz(obs[t].first, obs[t].second, t);
    for(int i = 1; i <= n; i++) cout << wynik[i] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
