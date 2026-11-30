// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Skarpetki (ska) - XVI OIJ, I etap

    Obserwacje:
    1. Pary jednego koloru nie zależą od drugiego koloru, więc liczymy kolory osobno.
    2. Z k skarpetek jednego koloru da się zrobić k / 2 par (dzielenie całkowite).
    3. Wynik = (liczba B) / 2 + (liczba C) / 2.
    Złożoność: O(długość ciągu).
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
    int white = count(s.begin(), s.end(), 'B'); // białe
    int black = count(s.begin(), s.end(), 'C'); // czarne
    cout << white / 2 + black / 2 << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
