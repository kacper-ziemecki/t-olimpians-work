// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Odleglosc miast i oraz j to min(d, L - d), gdzie d to droga zgodna z ruchem wskazowek zegara, a L to dlugosc calej autostrady.
// 2. Dla ustalonego i najlepszy jest ostatni punkt z 2d <= L albo nastepny po nim.
// 3. Gdy i sie przesuwa, ten punkt tez idzie tylko do przodu, wiec dwa wskazniki daja O(n).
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
    int n;
    cin >> n;
    vector<long long> p(2 * n + 1); // pozycje miast, trasa zapisana dwa razy
    vector<int> a(n);
    for(int &x : a) cin >> x;
    for(int i = 0; i < 2 * n; i++) p[i + 1] = p[i] + a[i % n];
    long long L = p[n], wynik = 0;
    int j = 0;
    for(int i = 0; i < n; i++){
        j = max(j, i);
        while(2 * (p[j + 1] - p[i]) <= L) j++;
        wynik = max({wynik, p[j] - p[i], L - (p[j + 1] - p[i])});
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
