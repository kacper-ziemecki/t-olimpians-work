// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Slowo ma najwyzej 200 liter, wiec dla kazdego fragmentu mozna sprawdzic, czy jest parzystym palindromem:
//    skrajne litery sa rowne i srodek tez jest palindromem.
// 2. d[i] = najlepsza liczba palindromow w rozkladzie pierwszych i liter (osobno minimum i maksimum).
// 3. Pamietamy poczatek ostatniego palindromu i odtwarzamy rozklad od konca.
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

string s;
bool pal[205][205]; // pal[i][j] = fragment [i, j) jest parzystym palindromem (lub pusty)

// znak = 1: minimalna liczba czesci, znak = -1: maksymalna
bool rozklad(int znak){
    const int INF = 1e9;
    int n = s.size();
    vector<int> d(n + 1, INF), pop(n + 1);
    d[0] = 0;
    for(int j = 2; j <= n; j += 2)
        for(int i = 0; i < j; i += 2)
            if(pal[i][j] && d[i] < INF && d[i] + znak < d[j]) d[j] = d[i] + znak, pop[j] = i;
    if(d[n] == INF) return false;
    vector<string> w;
    for(int j = n; j > 0; j = pop[j]) w.pb(s.substr(pop[j], j - pop[j]));
    for(int i = w.size() - 1; i >= 0; i--) cout << w[i] << (i ? ' ' : '\n');
    return true;
}

void solve(){
    cin >> s;
    int n = s.size();
    for(int i = 0; i <= n; i++) pal[i][i] = true;
    for(int dl = 2; dl <= n; dl += 2)
        for(int i = 0; i + dl <= n; i++)
            pal[i][i + dl] = s[i] == s[i + dl - 1] && pal[i + 1][i + dl - 1];
    if(n % 2 || !rozklad(1)) cout << "NIE" << endl;
    else rozklad(-1);
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
