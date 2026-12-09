// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kompas (kompas) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Wystarczy przejść trasę i przy pierwszej wizycie na polu nadać mu kolejny numer.
    2. N - wiersz w górę, S - w dół, W - kolumna w lewo, E - w prawo. Start w (1, 1) ma numer 1.
    Złożoność: O(N * M + L).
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
    int N, M, L;
    string s;
    cin >> N >> M >> L >> s;
    vector<vector<int>> nr(N, vector<int>(M, 0));
    int x = 0, y = 0, licznik = 0;
    nr[0][0] = ++licznik;
    for(char c : s){
        if(c == 'N') x--;
        else if(c == 'S') x++;
        else if(c == 'W') y--;
        else y++;
        if(!nr[x][y]) nr[x][y] = ++licznik; // pierwszy raz na tym polu
    }
    string out;
    for(int i = 0; i < N; i++)
        for(int j = 0; j < M; j++){
            out += to_string(nr[i][j]);
            out += (j + 1 < M ? ' ' : '\n');
        }
    cout << out;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
