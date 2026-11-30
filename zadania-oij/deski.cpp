// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Deski (des) - XIV OIJ, I etap

    Obserwacje:
    1. Piaskownica o boku s wymaga czterech desek o długości >= s (dłuższe skracamy).
    2. Największe takie s to czwarta największa długość deski. Pole = s * s (do 10^18 - long long).
    3. Gdy desek jest mniej niż 4, odpowiedź to 0.
    Złożoność: O(N) (nth_element).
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
    vector<long long> l(n);
    for(auto &x : l) cin >> x;
    if(n < 4){ cout << 0 << endl; return; }
    nth_element(l.begin(), l.begin() + 3, l.end(), greater<long long>()); // 4. największa
    cout << l[3] * l[3] << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
