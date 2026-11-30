// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zmiennoliterowe słowo (zmi) - XIV OIJ, II etap (sesja próbna)

    Obserwacje:
    1. Z każdego maksymalnego bloku k jednakowych sąsiednich liter musi zostać co najwyżej jedna,
       więc trzeba zakryć co najmniej k - 1 liter z bloku.
    2. Zostawienie po jednej literze z każdego bloku daje słowo zmiennoliterowe (sąsiednie bloki
       mają różne litery), więc wynik = liczba pozycji i z s[i] == s[i-1].
    Złożoność: O(n).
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
    string s;
    cin >> s;
    int ans = 0;
    for(size_t i = 1; i < s.size(); i++)
        if(s[i] == s[i - 1]) ans++;
    cout << ans << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
