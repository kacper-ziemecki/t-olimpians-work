// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Jabłka i gruszki (jig) - XIII MOI, zawody indywidualne, etap I

    Obserwacje:
    1. Szukamy liczby par (i, j) z a[i] + b[j] = x.
    2. Zliczamy wagi worków gruszek w mapie; dla każdego worka jabłek dodajemy liczbę
       worków gruszek o wadze x - a[i].
    3. Wynik może sięgać 200 000^2 = 4 * 10^10 - long long.
    Złożoność: O((n + m) log m).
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

void solve(){
    int n, m;
    long long x;
    cin >> n >> m >> x;
    vector<long long> a(n);
    for(auto &v : a) cin >> v;
    map<long long, int> ile; // waga worka gruszek -> liczba takich worków
    for(int i = 0; i < m; i++){
        long long v;
        cin >> v;
        ile[v]++;
    }
    long long wynik = 0;
    for(long long v : a){
        auto it = ile.find(x - v);
        if(it != ile.end()) wynik += it->second;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
