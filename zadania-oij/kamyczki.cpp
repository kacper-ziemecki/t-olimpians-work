// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kamyczki (kamyczki) - X OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Jeśli wykonamy k ruchów "po jednym z każdego stosu", to stosy o rozmiarze <= k znikną same,
       a każdy większy trzeba zabrać osobnym ruchem. Koszt: k + liczba stosów > k (kolejność ruchów
       nie ma znaczenia).
    2. Opłaca się tylko k = 0 lub k równe rozmiarowi któregoś stosu. Po posortowaniu sprawdzamy wszystkie.
    Złożoność: O(n log n).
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
    vector<long long> s(n);
    for(auto &x : s) cin >> x;
    sort(s.begin(), s.end());
    long long wynik = n - (lower_bound(s.begin(), s.end(), 1LL) - s.begin()); // k = 0: niepuste stosy
    for(int i = 0; i < n; i++){
        long long k = s[i];
        long long wieksze = s.end() - upper_bound(s.begin(), s.end(), k);
        wynik = min(wynik, k + wieksze);
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
