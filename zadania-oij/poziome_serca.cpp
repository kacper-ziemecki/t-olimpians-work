// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Poziome serca (poz) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Serduszko ma 9 wierszy i szerokość 11 znaków. Każdy wiersz serduszka dopełniamy spacjami do
       szerokości 11, a kolejne serduszka sklejamy z jedną spacją odstępu.
    2. Wiersz wyjścia to N kopii tego samego kawałka - budujemy go raz na wiersz, a na końcu
       obcinamy spacje na końcu wiersza.
    3. Wyjście ma ok. 10^7 znaków - wypisujemy całymi wierszami.
    Złożoność: O(N).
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

const vector<string> SERCE = {
    " @@@   @@@",
    "@   @ @   @",
    "@    @    @",
    "@         @",
    " @       @",
    "  @     @",
    "   @   @",
    "    @ @",
    "     @"};

void solve(){
    int n;
    cin >> n;
    for(const string &w : SERCE){
        string kawalek = w;
        kawalek.resize(11, ' ');  // dopełnienie do szerokości serduszka
        kawalek += ' ';           // odstęp między serduszkami
        string row;
        row.reserve(kawalek.size() * n);
        for(int i = 0; i < n; i++) row += kawalek;
        while(!row.empty() && row.back() == ' ') row.pop_back(); // bez spacji na końcu
        cout << row << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
