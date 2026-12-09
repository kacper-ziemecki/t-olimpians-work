// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Bierki (bie) - I OIG, etap II

    Obserwacje:
    1. Z każdych trzech bierek zbioru da się ułożyć trójkąt wtedy i tylko wtedy, gdy dwie
       najkrótsze mają sumę większą od najdłuższej.
    2. Po posortowaniu wystarczy rozważać spójne fragmenty a[i..j]: dla optymalnego zbioru
       z drugą najkrótszą na pozycji q i najdłuższą na r, fragment a[q-1..r] też jest dobry
       i nie mniejszy.
    3. Dla każdego i największe j to ostatnia pozycja z a[j] < a[i] + a[i+1] (wyszukiwanie
       binarne); wynik to max (j - i + 1).
    Złożoność: O(N log N).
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
    int n;
    cin >> n;
    vector<int> a(n);
    for(auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    int wynik = min(n, 2);
    for(int i = 0; i + 1 < n; i++){
        int j = lower_bound(a.begin(), a.end(), a[i] + a[i + 1]) - a.begin() - 1;
        wynik = max(wynik, j - i + 1);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
